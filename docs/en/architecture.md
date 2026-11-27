# Architecture — GG Core

## Overview

```text
GNOME Shell
  └── extension.js (entry point)
        └── GGCore
              └── GGIndicator (PanelMenu.Button)
                    └── PopupMenu (status/version/session)
```

## Responsibilities

- **extension.js**: minimal GNOME Shell bridge; no business logic.
- **core.js**: core runtime state and components.
- **stylesheet.css**: GG-scoped visual styling (`gg-*`).

## Next layers

- `core/settings`: GSettings/schema.
- `core/compatibility`: GNOME version handling.
- `core/diagnostics`: logs and exportable state.
- `modules/*`: dock, launcher, control center, etc.
