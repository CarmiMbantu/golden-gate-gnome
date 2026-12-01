# Golden Gate Visual Unification

## Objective

Unify Shell, GTK3/GTK4, and GG-owned icons around one Liquid Glass language: shared tokens, specular 1px borders, 14px containers / 8px controls, gold accent, and dark/light-compatible surfaces.

## Pack layout

```text
golden-gate-gnome/
├── design-system/                  # Source of truth
│   ├── tokens/
│   │   ├── colors.json
│   │   ├── radii.json
│   │   ├── motion.json
│   │   ├── shadows.json
│   │   ├── borders.json
│   │   ├── typography.json
│   │   ├── geometry.json           # Dock/menu/icon forms (mapped from reference)
│   │   └── tokens.css              # Shared CSS vars for GTK themes
│   └── glass/
│       └── presets.json            # KDE ref + GNOME approximation
├── core/extension/                 # GNOME Shell extension (runtime)
│   ├── design/
│   │   ├── tokens.js               # JS mirror of tokens
│   │   ├── presets.js              # JS mirror of glass preset
│   │   └── prefsStyles.js          # GTK4 prefs liquid controls
│   ├── modules/{dock,topbar,windowControls}.js
│   └── stylesheet.css              # gg-* scoped Shell styles
├── themes/GoldenGate/              # Installable theme skeleton pack
│   ├── index.theme
│   ├── tokens/
│   │   └── golden-gate-tokens.css
│   ├── gnome-shell/
│   │   └── gnome-shell.css
│   ├── gtk-3.0/
│   │   └── gtk.css
│   └── gtk-4.0/
│       └── gtk.css
├── icons/GoldenGate-Icons/         # Installable GG-owned icon theme
│   ├── index.theme
│   └── scalable/
│       ├── actions/                # system-search-symbolic, golden-gate-logo-symbolic
│       ├── status/                 # golden-gate-control-center-symbolic
│       ├── places/                 # folder, folder-download, user-trash, user-trash-full
│       └── apps/                   # gg-app-template.svg (squircle safe area)
└── assets/icons/GoldenGate-Icons/  # Bundled copy for extension runtime
```

## Reference mapping (from the ZIP)

The source ZIP's forms are mapped file-by-file in
[`reference-mapping.md`](reference-mapping.md). Short version:

- `src/offline/gtk/MacTahoeLiquidKde-{Light,Dark}/{gtk-3.0,gtk-4.0,gnome-shell}/*.css`
  → `themes/GoldenGate/`
- `.../taskmanager/launcher/DockMetrics.qml` + `DockIcon.qml`
  → `geometry.json` (39px, margin 0, spacing 4, magnification 1.09/140ms, 56/64 safe area)
- `docs/menu-reference-comparison.md`
  → `geometry.json` menu (17px squircle corner, 5px inset, 8px selected row)
- `.../controlcenter/contents/ui/controlcenter.svg`
  → original GG double-slider symbolic (form only, not copied)

See [`verification-checklist.md`](verification-checklist.md) for the
post-reload checks.

## Integration

### 1) Tokens

- Edit `design-system/tokens/*.json` first.
- Sync `design-system/tokens/tokens.css`.
- Sync `core/extension/design/tokens.js` / `presets.js`.
- Verify Shell CSS (`core/extension/stylesheet.css`) and GTK skeletons use the same values.

### 2) GNOME Shell extension

```bash
./install.sh
# Relogin on Wayland, then:
gnome-extensions enable golden-gate-gnome@artdustudiolinux.dev
```

The extension loads bundled GG icons from `assets/icons/GoldenGate-Icons/` with system fallback.

### 3) GTK theme skeletons

```bash
mkdir -p ~/.themes
cp -a themes/GoldenGate ~/.themes/
```

Select `GoldenGate` in GNOME Tweaks/appearance tools. GTK4/libadwaita coverage is partial by design.

### 4) Icon theme

```bash
mkdir -p ~/.local/share/icons
cp -a icons/GoldenGate-Icons ~/.local/share/icons/
gtk-update-icon-cache -f -t ~/.local/share/icons/GoldenGate-Icons
gsettings set org.gnome.desktop.interface icon-theme 'GoldenGate-Icons'
```

## GG-owned vs system icons

- **GG-owned**: logo/search/control-center symbolics, folder/download/trash place icons, future indicator/badges. Bundled in extension and available as icon theme.
- **App icons**: keep `app.create_icon_texture()` / system icon theme. Do not replace all app icons without a full licensed icon theme project.

## Validation

```bash
./tests/smoke.sh
./install.sh
# relogin Wayland
journalctl --user -b -g "Golden Gate GNOME" --no-pager
```
