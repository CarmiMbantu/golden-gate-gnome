# Golden Gate GNOME

Golden Gate GNOME is an open-source, GNOME-native desktop customization project inspired by the visual direction of [macos-golden-gate-liquid-kde](https://github.com/lestercorderomurillo/macos-golden-gate-liquid-kde).

This repository does **not** copy KDE Plasma code or Apple proprietary assets. It rebuilds the experience for GNOME Shell with modular, testable components.

## Status

**Current milestone: GG Core 0.12.0 (Foundation + Design System + Topbar + Settings + Dock)**

- [x] GNOME Shell extension scaffold (GNOME 48)
- [x] `GGCore` lifecycle (`enable/disable`) with cleanup
- [x] Top bar indicator + status menu
- [x] User-space installer / uninstaller
- [x] Bilingual docs starter (FR/EN)
- [x] GSettings/schema (active preset, diagnostics, modules, conflicts)
- [x] Design system tokens + Golden Gate Official glass preset (GNOME-mapped)
- [x] Module registry, diagnostics logger, conflict detection
- [x] GG Topbar MVP module (scoped panel styling)
- [x] Preferences split into dedicated pages/sections (Topbar, Dock layout/appearance/behavior, Modules, Animations, About)
- [x] Preferences UI (Topbar + Dock: blur, opacity, radius, brightness, icon size, spacing, padding, margin, magnification, indicator style dot/dots/line/none, position, launch bounce/scale/duration, autohide/speed, dodge, hide native dash)
- [x] Module enable/disable toggles in preferences
- [x] Animation profile setting (none/subtle/dynamic)
- [x] GG Dock module (favorites/running apps, glass styling, configurable layout, native dash hiding, unified indicator state machine, call-like launch bounce)
- [ ] Launcher, Control Center, Notifications modules
- [ ] Full backup/restore/update installer

## Quick install (local user)

```bash
git clone https://github.com/<your-org>/golden-gate-gnome.git
cd golden-gate-gnome
chmod +x install.sh uninstall.sh
./install.sh
```

Verify:

```bash
gnome-extensions info golden-gate-gnome@artdustudiolinux.dev
```

On Wayland, log out and log back in if GNOME Shell does not pick up the new extension immediately.

Uninstall:

```bash
./uninstall.sh
```

## Project layout

```text
core/
  extension/        # GNOME Shell extension (GG Core)
docs/
  fr/               # Learning docs (French)
  en/               # Contributor/docs (English)
installer/          # Future installer modules
tests/              # Smoke/static checks
```

## Development rules

- No feature is “done” until tested.
- `disable()` must clean up every object/signal/timer created in `enable()`.
- Declare only GNOME Shell versions actually tested.
- Do not modify system files; user-space install by default.
- Do not redistribute Apple proprietary fonts/wallpapers/icons/sounds.

## Documentation

- Français: [docs/fr/README.md](docs/fr/README.md)
- English: [docs/en/README.md](docs/en/README.md)

## License

GPL-3.0. See [LICENSE](LICENSE). Upstream inspiration and third-party notices must be preserved where applicable; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
