# Golden Gate GNOME — Documentation FR

## Objectif

Ce dossier accompagne la masterclass en français. Le but est de comprendre **pourquoi** chaque choix est fait, puis de l'appliquer dans le code.

## Cours 1 — GG Core (Foundation)

### Ce que fait GG Core

GG Core est la base commune du projet. Pour le moment, il :

1. Charge une extension GNOME Shell 48.
2. Crée un indicateur dans la barre supérieure.
3. Affiche un menu de statut.
4. Se nettoie complètement lors de `disable()`.

### Fichiers clés

- `core/extension/metadata.json` — identité de l'extension (UUID, versions GNOME supportées, version).
- `core/extension/extension.js` — point d'entrée GNOME Shell (`enable/disable`).
- `core/extension/core.js` — logique principale GG Core.
- `core/extension/stylesheet.css` — styles scopés `gg-*`.

### Règle essentielle

Tout ce qui est créé dans `enable()` doit être détruit/déconnecté dans `disable()`.

Exemples :
- `Main.panel.addToStatusArea(...)` -> `indicator.destroy()` dans `disable()`.
- `signal.connect(...)` -> `signal.disconnect(id)` dans `destroy/disable`.
- timers/sources -> `GLib.source_remove()`.

### Vérification

```bash
./tests/smoke.sh
./install.sh
gnome-extensions info golden-gate-gnome@artdustudiolinux.dev
```

Puis tester visuellement dans GNOME (Wayland) et vérifier les logs.
