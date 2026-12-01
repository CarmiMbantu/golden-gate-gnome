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

## Cours 2 — GG Dock : effets et indicateurs

### L'idée à retenir

Le dock possède **un seul moteur d'état** pour tous les styles d'indicateur. Quatre
réglages sont proposés dans **Dock → Appearance → Indicator style** :

| Style | Comportement |
|-------|--------------|
| `dot` | un point sous l'icône quand l'app a au moins une fenêtre |
| `dots` | un point **par fenêtre ouverte** (maximum 4), comme sur les docks classiques |
| `line` | une barre courte à la place du point |
| `none` | aucun indicateur visible, mais l'espace réservé reste identique |

Peu importe le style choisi, la réaction est la même :

1. une app **non lancée** affiche un point très discret (`gg-dock-dot-idle`) ;
2. une app **lancée** affiche un indicateur visible (`gg-dock-dot-running`) ;
3. une app **focalisée** colore l'indicateur en ambre (`gg-dock-dot-focused`) ;
4. au **clic**, l'icône bondit et oscille avant l'activation de la fenêtre.

C'est le point important : on ne reconstruit pas le dock à chaque changement de
focus. On met seulement à jour les classes CSS et les enfants du conteneur
d'indicateur via `_refreshStates()` / `_updateIndicator()` dans
`core/extension/modules/dock.js`.

### L'animation « façon appel »

Quand tu cliques sur une icône, `_launchApp()` enchaîne :

1. une montée rapide avec `scale_x/scale_y` et une légère rotation
   (`rotation_angle_z`) — c'est le dondinement ;
2. l'activation réelle de l'app après un court délai ;
3. un retour à l'état normal avec `EASE_OUT_BACK` pour le côté élastique.

Trois réglages permettent d'ajuster l'effet dans **Dock → Behavior** :

- `dock-launch-scale` (1.00 - 2.00) : taille maximale de l'icône pendant le bond ;
- `dock-launch-bounce` (0.0 - 15.0) : angle d'inclinaison en degrés ;
- `dock-launch-duration` (80 - 400 ms) : délai avant l'ouverture de la fenêtre.

Le profil global **Animations → Animation profile** agit comme multiplicateur :
`none` coupe l'effet, `subtle` réduit l'amplitude à 60 %, `dynamic` garde
l'amplitude complète. Le style d'indicateur n'influence **pas** l'animation :
`dot`, `dots`, `line` et `none` réagissent exactement de la même manière.

### Pourquoi un conteneur d'indicateur permanent ?

Même avec `none`, on ajoute un point invisible (`opacity = 0`). Cela évite que
l'icône se déplace verticalement quand on change de style. C'est un petit
détail, mais c'est lui qui rend l'interface cohérente.

### Vérification réelle

```bash
cd /home/legion/Templates/GoldenGate/golden-gate-gnome
./install.sh
```

Puis, dans une session GNOME Shell 48 (Wayland) :

1. désactiver/réactiver l'extension ou se reconnecter ;
2. ouvrir plusieurs fenêtres d'une même app et passer de `dot` à `dots` ;
3. vérifier que le nombre de points suit le nombre de fenêtres ;
4. cliquer sur une app et observer le bond avant l'affichage de la fenêtre ;
5. vérifier dans les logs qu'aucune erreur n'apparaît lors du changement de style.

Toute nouvelle animation doit être nettoyée dans `disable()` : les temporisateurs
sont enregistrés dans `this._timers` et supprimés avec `GLib.source_remove()`.

## Flou du Shell

`core/extension/modules/shellBlur.js` complète l'effet liquid glass en appliquant
`Shell.BlurEffect` en mode `BACKGROUND` aux surfaces du Shell que les modules
Topbar et Dock ne gèrent pas déjà :

- menus popup (paramètres rapides, calendrier, notifications) ;
- vue d'ensemble ;
- fenêtres modales et OSD ;
- panneau/dock uniquement si leur propre flou est désactivé.

Les réglages sont dans **Shell Blur** : `shell-blur-radius` (0 coupe l'effet),
`shell-blur-brightness` et un interrupteur par famille de surface. Le module
suit chaque effet nommé et déconnecte tous ses signaux dans `disable()` ; les
menus popup sont détectés dynamiquement via le signal `actor-added` de
`Main.uiGroup`.
