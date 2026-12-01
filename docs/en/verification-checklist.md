# Post-reload verification checklist

Run after installing the extension, theme pack and icon theme, then
**reloading GNOME Shell** (Wayland: log out / log back in; X11: `Alt+F2`, `r`,
`Enter`) or restarting the session.

## 1. Load & errors

- [ ] `journalctl --user -b -g "Golden Gate GNOME" --no-pager` shows no errors.
- [ ] `gnome-extensions list --enabled` contains `golden-gate-gnome@artdustudiolinux.dev`.
- [ ] `./tests/smoke.sh` passes.

## 2. Dock

- [ ] Icon size is **39px** and icons sit flush with the bottom edge — no empty band below the dock (`dock-edge-margin = 0`).
- [ ] Spacing is compact (**4px**); folders/stacks, minimized windows and trash stay inside the dock width.
- [ ] Hover magnification is smooth (~**1.09×**, 140ms) and never shifts the right section or overflows neighbours.
- [ ] Hover label appears; running apps show the open indicator.
- [ ] Trash icon switches empty/full; Downloads folder uses the GG folder icon.
- [ ] Minimize uses Genie/Scale (per `dock-minimize-effect`); reduced windows appear in the right zone or attached to their app icon.
- [ ] Clicking an app with 1 window focuses it; "Close" closes the window, "Quit" quits the app (no window-count confusion).

## 3. Top bar

- [ ] `#panelLeft`: GG logo at the extreme left, active app name in **bold**, app menus aligned after it.
- [ ] `#panelCenter`: **empty** — no clock or widget.
- [ ] `#panelRight`: third-party indicators first, then Wi-Fi, battery, **search**, **control center** (double sliders), then date/time at the far right.
- [ ] Date/time opens notifications + calendar.
- [ ] Panel is translucent on desktop/floating windows and darkens when a window is maximized on the active workspace.

## 4. Theme & tokens

- [ ] GTK3 apps use rounded 14px containers / 8px controls and 1px specular borders (`GTK_THEME=GoldenGate <app>`).
- [ ] GTK4/libadwaita apps honor the named colors (partial coverage expected).
- [ ] Shell popups/quick settings use ~17px corners, 5px inset, 8px selected rows.
- [ ] `design-system/tokens/*.json`, `tokens.css` and `core/extension/design/tokens.js` hold the same values.

## 5. Icons

- [ ] `gsettings get org.gnome.desktop.interface icon-theme` → `'GoldenGate-Icons'`.
- [ ] `gtk-update-icon-cache -f -t ~/.local/share/icons/GoldenGate-Icons` ran without error.
- [ ] Top Bar symbolics are crisp and monochrome at 16px; search + GG logo visible.
- [ ] Missing app icons fall back cleanly (`Inherits=Adwaita,hicolor`) — no blank squares.

## 6. Disable / restore

- [ ] Disable the extension; native GNOME panel layout is restored (Activities and date menu back in their default boxes).
- [ ] No leftover `gg-*` actors or styles; `disable()` disconnect signals and clears overrides.

## Quick commands

```bash
cd /home/legion/Templates/GoldenGate/golden-gate-gnome
./tests/smoke.sh
./install.sh
mkdir -p ~/.themes && cp -a themes/GoldenGate ~/.themes/
mkdir -p ~/.local/share/icons && cp -a icons/GoldenGate-Icons ~/.local/share/icons/
gtk-update-icon-cache -f -t ~/.local/share/icons/GoldenGate-Icons
gsettings set org.gnome.desktop.interface icon-theme 'GoldenGate-Icons'
journalctl --user -b -g "Golden Gate GNOME" --no-pager
```
