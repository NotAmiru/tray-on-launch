# Tray on Launch

Millennium plugin: when a game starts, Steam's main window is closed. With Steam's own close-to-tray setting (on by default) this sends it to the tray, the same as clicking ✕.

- **Bring Steam back when the game closes** (on by default): only if the plugin hid Steam and no other game is still running.
- **Exclusions**: pick installed games that should never hide Steam.
- Settings use Steam's own toggle, dropdown and field components, so they follow your theme.

## Install

1. Download `tray-on-launch.star` from the latest release.
2. Put it in Millennium's plugins folder: `<Steam>\millennium\plugins\` on Windows, `~/.local/share/millennium/plugins/` on Linux.
3. Enable **Tray on Launch** under Millennium's plugins and restart Steam if asked.

Keep Steam's close-to-tray behaviour on, or closing the window will exit Steam instead.

## How it works

- `SteamClient.GameSessions.RegisterForAppLifetimeNotifications` reports `{ unAppID, nInstanceID, bRunning }` when a game process starts or stops.
- Hide: `g_PopupManager.GetExistingPopup('SP Desktop_uid0').window.SteamClient.Window.Close()`.
- Restore: `ShowWindow()` + `BringToFront()` on the same window.
- Exclusions are stored as app ids in `localStorage['tray-on-launch.excluded']`.
- Console: `__trayOnLaunch.running`, `__trayOnLaunch.hidBySelf`, `__trayOnLaunch.excluded`, `__trayOnLaunch.dispose()`.

## Building

Starlight project (Bun). `bun install`, then `bun run build` writes `dist/tray-on-launch.star`; `bun run dev` rebuilds on change.
