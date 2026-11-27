# Architecture — GG Core

## Vue d'ensemble

```text
GNOME Shell
  └── extension.js (entry point)
        └── GGCore
              └── GGIndicator (PanelMenu.Button)
                    └── PopupMenu (status/version/session)
```

## Responsabilités

- **extension.js**: pont minimal avec GNOME Shell. Pas de logique métier.
- **core.js**: état et composants runtime du core.
- **stylesheet.css**: apparence des éléments GG, classes préfixées `gg-`.

## Prochaines évolutions

- `core/settings`: GSettings/schema.
- `core/compatibility`: gestion des versions GNOME.
- `core/diagnostics`: logs et état exportable.
- `modules/*`: dock, launcher, control center, etc.
