# Golden Gate Icon Import

Importe des icônes **avec licence vérifiée** dans `icons/GoldenGate-Icons/`.

## Règle
N’importe pas d’assets propriétaires/marqués sans droits. Chaque fichier importé doit avoir une entrée dans un manifest de licence.

## Licences acceptées (strict)
Seules ces licences sont acceptées par le script :

```text
CC0-1.0
CC-BY-4.0
MIT
Apache-2.0
ISC
BSD-2-Clause
BSD-3-Clause
```

Le code du projet est GPL-3.0-or-later. Les icônes tierces importées **gardent leur licence d’origine** et sont créditées dans `GENERATED-LICENSES.md`. Elles ne sont pas relicenciées GPL.

## Manifest (`manifest.json`)
```json
[
  {
    "file": "firefox.svg",
    "target": "scalable/apps/firefox.svg",
    "license": "CC-BY-4.0",
    "source": "https://example.com/...",
    "author": "Nom",
    "notes": "optionnel"
  }
]
```

Champs requis : `file`, `target`, `license`, `source`, `author`. Le champ `target` doit rester dans le dossier du thème ; `file` doit rester dans le dossier source.

## Usage
```bash
python3 tools/import-icons/import_icons.py \
  --source /chemin/vers/icones \
  --manifest /chemin/vers/manifest.json \
  --theme icons/GoldenGate-Icons
```

Le script refuse l’import si une entrée manque de champ requis, si la licence n’est pas dans la liste, ou si le fichier source est absent.

## Sortie générée
- `IMPORT-MANIFEST.json` : historique des imports (source, auteur, licence).
- `GENERATED-LICENSES.md` : tableau des crédits à distribuer avec le projet.
