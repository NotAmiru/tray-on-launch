# Tray on Launch

Millennium plugin: when a game starts, Steam's main window is closed. With Steam's own close-to-tray setting (on by default) this sends it to the tray, the same as clicking ✕.

- Optional (on by default, in the plugin's settings page): bring Steam back when the game closes. This only happens if the plugin hid Steam and no other game is still running.
- Exclusions: installed games picked in the settings page never hide Steam (stored as app ids in `localStorage['tray-on-launch.excluded']`).
- Settings use Steam's own `ToggleField`, `DropdownItem` and `Field`, so they match the theme.
- Frontend only. The Lua backend just reports ready.

## How it works

- `SteamClient.GameSessions.RegisterForAppLifetimeNotifications` reports `{ unAppID, nInstanceID, bRunning }` when a game process starts or stops.
- Hide: `g_PopupManager.GetExistingPopup('SP Desktop_uid0').window.SteamClient.Window.Close()`.
- Restore: `ShowWindow()` + `BringToFront()` on the same window.
- Console: `__trayOnLaunch.running`, `__trayOnLaunch.hidBySelf`, `__trayOnLaunch.dispose()`.

## Install (this machine)

Linked as a junction: `Steam\millennium\plugins\tray-on-launch` → this folder, and enabled in Millennium's `config.json`.
After editing `frontend\index.tsx`, run `bun run build` and restart Steam.
