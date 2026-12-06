// @ts-nocheck
// Tray on Launch: when a game starts, close Steam's main window. With Steam's own
// close-to-tray setting (on by default) that sends it to the tray, exactly like clicking ✕.
import { definePlugin, IconsModule, ToggleField, DropdownItem, Field, DialogButton } from '@steambrew/client';

const React = window.SP_REACT;
const h = React.createElement;

const RESTORE_KEY = 'tray-on-launch.restore';
const EXCLUDED_KEY = 'tray-on-launch.excluded';

const readRestore = () => {
	try { return localStorage.getItem(RESTORE_KEY) !== '0'; } catch { return true; }
};
const writeRestore = (on) => {
	try { localStorage.setItem(RESTORE_KEY, on ? '1' : '0'); } catch { /* not saved */ }
};
// App ids that never send Steam to the tray.
const readExcluded = () => {
	try {
		const list = JSON.parse(localStorage.getItem(EXCLUDED_KEY) || '[]');
		return Array.isArray(list) ? list.map(Number).filter(Boolean) : [];
	} catch { return []; }
};
const writeExcluded = (ids) => {
	try { localStorage.setItem(EXCLUDED_KEY, JSON.stringify(ids)); } catch { /* not saved */ }
};

const mainWindow = () => window.g_PopupManager?.GetExistingPopup('SP Desktop_uid0')?.window;
const appName = (id) => window.appStore?.GetAppOverviewByAppID?.(id)?.display_name || `App ${id}`;
const installedApps = () =>
	(window.appStore?.allApps || [])
		.filter((a) => a.installed)
		.map((a) => ({ id: a.appid, name: a.display_name }))
		.sort((a, b) => a.name.localeCompare(b.name));

// Instances started while the plugin was watching, and whether we were the ones who hid Steam.
const running = new Set();
let hidBySelf = false;
let unregister = null;

function onLifetime(e) {
	if (readExcluded().includes(e.unAppID)) return;
	const id = `${e.unAppID}:${e.nInstanceID}`;
	const win = mainWindow();
	if (e.bRunning) {
		running.add(id);
		if (win && win.document.visibilityState === 'visible') {
			win.SteamClient.Window.Close();
			hidBySelf = true;
		}
		return;
	}
	if (!running.delete(id) || running.size > 0) return;
	if (hidBySelf && readRestore() && win) {
		win.SteamClient.Window.ShowWindow();
		win.SteamClient.Window.BringToFront();
	}
	hidBySelf = false;
}

async function start() {
	try { await App.WaitForServicesInitialized(); } catch { await new Promise((r) => setTimeout(r, 3000)); }
	const reg = SteamClient.GameSessions.RegisterForAppLifetimeNotifications(onLifetime);
	unregister = () => reg?.unregister?.();
	window.__trayOnLaunch = {
		running,
		get hidBySelf() { return hidBySelf; },
		get excluded() { return readExcluded(); },
		dispose: () => { unregister?.(); delete window.__trayOnLaunch; },
	};
}

function Settings() {
	const [restore, setRestore] = React.useState(readRestore());
	const [excluded, setExcluded] = React.useState(readExcluded());
	const update = (ids) => { setExcluded(ids); writeExcluded(ids); };
	const choices = installedApps().filter((a) => !excluded.includes(a.id));

	return h(
		'div',
		{ className: 'tol-settings' },
		h(ToggleField, {
			label: 'Bring Steam back when the game closes',
			description: 'Only if this plugin hid Steam and no other game is still running.',
			checked: restore,
			onChange: (on) => { setRestore(on); writeRestore(on); },
		}),
		h(DropdownItem, {
			label: 'Exclusions',
			description: 'Steam stays open when these games start. Pick an installed game to add it.',
			rgOptions: choices.map((a) => ({ data: a.id, label: a.name })),
			selectedOption: null,
			strDefaultLabel: 'Add a game…',
			onChange: (opt) => update([...excluded, opt.data]),
		}),
		...excluded.map((id) =>
			h(Field, { key: id, label: appName(id), indentLevel: 1, className: 'tol-settings__excluded' },
				h(DialogButton, { style: { minWidth: 0, padding: '0 16px' }, onClick: () => update(excluded.filter((x) => x !== id)) }, 'Remove'))
		)
	);
}

export default definePlugin(() => {
	start();
	return { title: 'Tray on Launch', icon: h(IconsModule.Settings, null), content: h(Settings, null) };
});
