# Golden Gate GNOME — Documentation EN

## Purpose

This directory contains English documentation for contributors and GitHub users.

## Course 1 — GG Core (Foundation)

GG Core is the shared foundation. The current milestone provides:

1. A GNOME Shell 48 extension scaffold.
2. A top bar indicator.
3. A status menu.
4. Clean lifecycle management (`enable/disable`).

## Key files

- `core/extension/metadata.json` — extension identity and supported GNOME Shell versions.
- `core/extension/extension.js` — GNOME Shell entry point.
- `core/extension/core.js` — core runtime logic.
- `core/extension/stylesheet.css` — scoped `gg-*` styles.

## Lifecycle rule

Anything created during `enable()` must be cleaned up during `disable()`.

## Checks

```bash
./tests/smoke.sh
./install.sh
gnome-extensions info golden-gate-gnome@artdustudiolinux.dev
```

Test on real GNOME Shell sessions before declaring compatibility.
