# Reference → Golden Gate mapping

Source: `macos-golden-gate-liquid-kde.zip` (project *macos-golden-gate-liquid-kde*,
build `3c8f51eb84af8a6a45ac`). The archive contains the **forms** (geometry,
materials, layout rules) described in the master prompt. We reproduce those
forms as **original GNOME artifacts** — no Apple or third-party artwork is
copied into this repository.

## Where the forms live in the archive

| Reference path (inside the ZIP) | What it defines | GG target |
|---|---|---|
| `src/offline/gtk/MacTahoeLiquidKde-Light/gtk-3.0/gtk.css` | GTK3 glass surfaces, headerbars, buttons, radii | `themes/GoldenGate/gtk-3.0/gtk.css` |
| `src/offline/gtk/MacTahoeLiquidKde-Light/gtk-4.0/gtk.css` | GTK4/libadwaita named colors, cards, popovers | `themes/GoldenGate/gtk-4.0/gtk.css` |
| `src/offline/gtk/MacTahoeLiquidKde-{Light,Dark}/gnome-shell/gnome-shell.css` | Panel, popups, quick settings, dash | `themes/GoldenGate/gnome-shell/gnome-shell.css` + `core/extension/stylesheet.css` |
| `src/offline/gtk/MacTahoeLiquidKde-Dark/gtk-3.0/gtk-dark.css` | Dark variant palette | dark overrides in `themes/GoldenGate/gtk-3.0/gtk.css` |
| `src/offline/plasmoids/org.kde.mac.tahoe.liquid.taskmanager/launcher/DockMetrics.qml` | Dock cell size `thickness × 13/17` (≈39px), compact pitch | `design-system/tokens/geometry.json` → `dock.iconSize`, `dock.spacing` |
| `.../launcher/DockIcon.qml` | Magnification `1.09` / `140ms OutCubic`; artwork coverage apps `56/64`, trash `53/64` | `geometry.json` → `dock.magnification`, `dock.safeArea`, `dock.trashArtworkHeight`; `icons/.../apps/gg-app-template.svg` |
| `src/offline/plasmoids/org.kde.mac.tahoe.liquid.globalmenu/` | Left-aligned active app name + app menus, empty centre | `core/extension/modules/topbar.js` (`#panelLeft` / `#panelCenter` / `#panelRight`) |
| `src/offline/plasmoids/org.kde.mac-tahoe-liquid-kde.controlcenter/contents/ui/controlcenter.svg` | Double-slider control-center glyph (GPL-3.0) | **form only** → original `icons/.../status/golden-gate-control-center-symbolic.svg` |
| `docs/menu-reference-comparison.md` | Squircle corner extent ≈17px, inset 5px, selected row radius 8px on 24px row | `geometry.json` → `menu.*`; Shell theme popup geometry |
| `docs/glass-materials.md` + `GLASS_PRESETS.md` | Golden Gate Official: blur 4, refraction 0.032, 3-stop light/dark tint | `design-system/glass/presets.json` (GNOME approximation) |
| `docs/topbar-integration.md` | Panel indicator ordering, translucency on maximized window | `core/extension/modules/topbar.js` |

## Extracted geometry (the "forms")

```text
Dock
  iconSize            = 39 px            (panel ~51 px × 13/17)
  edgeMargin          = 0                (flush with bottom edge)
  spacing             = 4 px             (compact)
  magnification       = 1.09             (140 ms, OutCubic, per-icon in place)
  app artwork         = 56 / 64 canvas   (safe area)
  trash artwork       = 53 / 64 canvas

Menu / popups
  corner extent       = 17 px            (continuous squircle)
  content inset       = 5 px
  selected row radius = 8 px             (on a 24 px row)
  specular border     = 1 px

Top bar symbolics
  viewBox             = 16 × 16
  inset               = 1 px
  monochrome          = currentColor / #bebebe

Glass (Golden Gate Official, GNOME-mapped)
  blur                = 4  (KDE) → layered rgba surfaces (GNOME)
  refraction          = 0.032 (KDE) → 1px specular rim (GNOME)
  tint                = 3-stop light/dark gradient overlay
```

## Licensing boundary

- The reference icon archive (`MacTahoeLiquidKde-Icons.tar.zst`) and
  `src/offline/icons/overrides/*.svg` contain macOS-derived app artwork
  (Finder, App Store, Settings…). **These are not imported.**
- The reference control-center SVG is `GPL-3.0-or-later`; we kept only its
  abstract two-slider form and redrew an original GG symbol.
- Every GG SVG and CSS token set here is original (`CC0-1.0` for icons unless
  noted). See `assets/README.md` and `icons/GoldenGate-Icons/README.md`.

## Result

The two folders you asked for are:

- **Themes:** `themes/GoldenGate/` — `gnome-shell/`, `gtk-3.0/`, `gtk-4.0/`,
  `tokens/`, `index.theme`.
- **Icons:** `icons/GoldenGate-Icons/` — `scalable/actions/`, `status/`,
  `places/`, `apps/`, `index.theme` (bundled runtime copy in
  `assets/icons/GoldenGate-Icons/`).

The shared geometry lives in `design-system/tokens/geometry.json`, is exposed
as CSS variables in `design-system/tokens/tokens.css`, and is mirrored at
runtime in `core/extension/design/tokens.js`.
