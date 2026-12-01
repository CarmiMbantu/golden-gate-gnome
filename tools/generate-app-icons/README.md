# Générateur d’icônes GG pour toutes les apps

Ce script garantit que **chaque application installée** a une icône GG-owned, sans copier d’artwork propriétaire.

## Principe
- Scanne les fichiers `.desktop` installés (`/usr/share/applications`, `~/.local/share/applications`, etc.).
- Pour chaque `Icon=` trouvé, choisit de façon **déterministe** (SHA-256 du nom) une des 16 icônes génériques GG originales.
- Crée un symlink `<icon>.svg` -> `gg-generic-N.svg` dans `scalable/apps/`.
- Même app = même icône sur toutes les machines.

## Usage
```bash
python3 tools/generate-app-icons/generate_app_icons.py \
  --theme ~/.local/share/icons/GoldenGate-Icons --cache
```

Relance après installation d’une nouvelle app, ou hooks dans `install.sh`.

Tout est CC0-1.0, original, sans marques copiées.
