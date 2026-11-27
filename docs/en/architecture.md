# Architecture — GG Core

## Overview

```text
GNOME Shell
  └── extension.js (entry point)
        └── GGCore
              ├── GGLogger (diagnostics)
              ├── GGModuleRegistry (modules lifecycle)
              ├── Conflict detection (known extensions)
              ├── GSettings (active-preset, diagnostics, conflicts)
              └── GGIndicator (PanelMenu.Button)
                    └── PopupMenu (status/preset/conflicts)
```

## Design system

- `design-system/tokens/*` — source tokens (JSON)
- `design-system/glass/presets.json` — KDE reference + GNOME mapping
- `core/extension/design/*.js` — runtime tokens/presets used by extension

## Responsibilities

- **extension.js**: minimal GNOME Shell bridge; no business logic.
- **core.js**: core runtime state, settings, modules, diagnostics.
- **lib/**: logger, module registry, conflict detection.
- **stylesheet.css**: GG-scoped visual styling (`gg-*`).

## Next layers

- `modules/*`: dock, launcher, control center, etc. registered through module registry.
- Full preferences UI (GTK4/Libadwaita).
- Backup/restore/update installer.