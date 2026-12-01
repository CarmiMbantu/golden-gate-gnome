# GoldenGate-Icons

Pack d'icônes GG-owned pour Golden Gate (Liquid Glass).

## Structure

```text
GoldenGate-Icons/
├── index.theme
└── scalable/
    ├── actions/
    │   ├── golden-gate-logo-symbolic.svg
    │   ├── system-search-symbolic.svg
    │   └── edit-find-symbolic.svg -> system-search-symbolic.svg
    ├── status/
    │   └── golden-gate-control-center-symbolic.svg
    ├── places/
    │   ├── folder.svg
    │   ├── folder-download.svg
    │   ├── user-trash.svg
    │   ├── user-trash-full.svg
    │   └── start-here-symbolic.svg -> ../actions/golden-gate-logo-symbolic.svg
    └── apps/
        ├── gg-app-template.svg
        ├── gg-*.svg                    # icônes GG génériques originales
        └── <noms app>.svg -> gg-*.svg   # alias pour apps courantes
```

## Icônes apps GG incluses (originales, métaphores génériques)

- Fichiers: `gg-files.svg` (`org.gnome.Nautilus`, `system-file-manager`, ...)
- Navigateur: `gg-browser.svg` (`org.gnome.Epiphany`, `web-browser`, ...)
- Terminal: `gg-terminal.svg` (`org.gnome.Terminal`, `org.gnome.Console`, ...)
- Paramètres: `gg-settings.svg` (`org.gnome.Settings`, `preferences-system`, ...)
- Logiciels: `gg-software.svg` (`org.gnome.Software`, ...)
- Éditeur de texte: `gg-text-editor.svg` (`org.gnome.TextEditor`, ...)
- Calculatrice: `gg-calculator.svg`
- Calendrier: `gg-calendar.svg`
- Musique: `gg-music.svg`
- Photos: `gg-photos.svg` (`org.gnome.Loupe`, `org.gnome.Photos`, ...)
- Courriel: `gg-mail.svg` (`org.gnome.Geary`, ...)
- Moniteur système: `gg-system-monitor.svg`

Ce sont des icônes **originales GG** (métaphores génériques, pas de marques/logos propriétaires copiés).

## Applications couvertes (icônes GG génériques)

Lot courant : Fichiers, Navigateur, Terminal, Paramètres, Logiciels, Éditeur de texte, Calculatrice, Calendrier, Musique, Photos, Courriel, Moniteur système, Téléchargements, Code/VS Code, Firefox, Thunderbird, GIMP, Inkscape, LibreOffice, Discord, Steam, Spotify, VLC, OBS, Blender, Chat, Maps, Météo, Horloge, Contacts, Notes, Caméra, Vidéo, Terminal+.

Ce sont des métaphores génériques originales. Les logos/marques officiels ne sont pas copiés.

## Import d’icônes sous licence compatible

Pour ajouter des icônes téléchargées légalement (CC0/MIT/CC-BY, etc.), utilise:

```bash
python3 tools/import-icons/import_icons.py \
  --source /chemin/vers/icones \
  --manifest /chemin/vers/manifest.json \
  --theme icons/GoldenGate-Icons
```

Voir `tools/import-icons/README.md`. Chaque import exige des métadonnées de licence.

## Conventions

- Symboliques Top Bar: `*-symbolic.svg`, `viewBox="0 0 16 16"`, monochrome (`#bebebe`/currentColor), marges ~1px.
- Icônes couleur Dock/Places/Apps: `viewBox="0 0 64 64"`, forme centrée dans ~54x54.
- Héritage: `Inherits=Adwaita,hicolor` pour compléter les apps manquantes.

## Installation locale

```bash
mkdir -p ~/.local/share/icons
cp -a icons/GoldenGate-Icons ~/.local/share/icons/
gtk-update-icon-cache -f -t ~/.local/share/icons/GoldenGate-Icons
gsettings set org.gnome.desktop.interface icon-theme 'GoldenGate-Icons'
```

## Licence / assets

SVG originaux Golden Gate (CC0-1.0 sauf mention contraire). Ne pas ajouter d'assets Apple/propriétaires ou de marques copiées.
