# GoldenGate Theme Pack (skeleton)

Squelettes unifiés pour l'écosystème visuel Golden Gate.

## Contenu

- `gnome-shell/gnome-shell.css` — squelette thème Shell (panel, popups, quick settings, overview, OSD).
- `gtk-3.0/gtk.css` — squelette GTK3 (headerbar, boutons, menus, inputs).
- `gtk-4.0/gtk.css` — squelette GTK4/libadwaita (named colors, headerbar, controls).
- `tokens/golden-gate-tokens.css` — copie des tokens partagés.
- `index.theme` — métadonnées du thème.

## Installation (test local)

```bash
mkdir -p ~/.themes
cp -a themes/GoldenGate ~/.themes/
# GTK: sélectionner GoldenGate dans GNOME Tweaks / gsettings
# Shell: nécessite User Themes + gnome-shell theme compatible
```

## Notes

- Le thème Shell complet est distinct du stylesheet de l'extension `core/extension/stylesheet.css`.
- Garder les valeurs alignées avec `design-system/tokens/*.json`.
- libadwaita limite le theming; le squelette GTK4 couvre les named colors et overrides légers.
