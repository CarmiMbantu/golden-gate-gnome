# Architecture — GG Core

## Vue d'ensemble

```text
GNOME Shell
  └── extension.js (point d'entrée)
        └── GGCore
              ├── GGLogger (diagnostics)
              ├── GGModuleRegistry (cycle de vie modules)
              ├── Détection conflits (extensions connues)
              ├── GSettings (preset actif, diagnostics, conflits)
              └── GGIndicator (PanelMenu.Button)
                    └── PopupMenu (statut/preset/conflits)
```

## Design system

- `design-system/tokens/*` — tokens source (JSON)
- `design-system/glass/presets.json` — référence KDE + mapping GNOME
- `core/extension/design/*.js` — tokens/presets runtime utilisés par l'extension

## Responsabilités

- **extension.js** : pont minimal avec GNOME Shell.
- **core.js** : état runtime, réglages, modules, diagnostics.
- **lib/** : logger, registre de modules, détection de conflits.
- **stylesheet.css** : styles GG scopés (`gg-*`).

## Prochaines couches

- `modules/*` : dock, launcher, control center, etc.
- UI de préférences GTK4/Libadwaita.
- Installateur backup/restore/update complet.