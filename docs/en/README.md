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

## Dock effects and indicators

### One state machine, four styles

The dock indicator is rendered by a single path in
`core/extension/modules/dock.js`: `_refreshStates()` walks the cached item map
and `_updateIndicator()` applies state classes and rebuilds only the indicator
children. The dock actors themselves are not destroyed on focus changes.

`dock-indicator-style` accepts four values:

| Value | Rendering |
|-------|-----------|
| `dot` | one dot for a running app |
| `dots` | one dot per open window (capped at 4) |
| `line` | a short bar instead of a dot |
| `none` | no visible indicator, but the reserved space stays identical |

All four styles follow the same reactions:

1. a non-running app gets a faint `gg-dock-dot-idle` marker;
2. a running app gets `gg-dock-dot-running`;
3. the focused app's marker turns amber via `gg-dock-dot-focused`;
4. clicking the icon runs the same launch animation regardless of style.

The container is always present. For `none`, an invisible marker keeps icon
geometry stable so switching styles never moves icons vertically.

### Launch animation ("call-like" bounce)

`_launchApp()` performs a short scale-and-rotate bounce on the icon, activates
the application after a configurable delay, then settles the icon with
`EASE_OUT_BACK`. Controls live under **Dock → Behavior**:

- `dock-launch-scale` (1.00 - 2.00): peak icon scale;
- `dock-launch-bounce` (0.0 - 15.0): wobble angle in degrees;
- `dock-launch-duration` (80 - 400 ms): delay before the window is activated.

The global `animation-profile` scales the effect: `none` disables it, `subtle`
uses 60% amplitude, `dynamic` uses full amplitude. Indicator style never changes
the animation, which is what keeps the dock reacting the same way in every mode.

### Contributor checklist

- Keep new animation timers in `this._timers` so `disable()` can remove them.
- Prefer `_refreshStates()` over `_rebuild()` for focus/window changes.
- Verify on GNOME Shell 48 (Wayland) with multiple windows of the same app and
  confirm logs stay clean while switching `dot` → `dots` → `line` → `none`.

## Shell blur

`core/extension/modules/shellBlur.js` completes the liquid-glass look by
applying `Shell.BlurEffect` in `BACKGROUND` mode to the Shell surfaces that the
Topbar and Dock modules do not already cover:

- popup menus (quick settings, calendar, notifications);
- overview;
- modal dialogs and OSD windows;
- panel/dock only when their own blur setting is off.

Settings live under **Shell Blur**: `shell-blur-radius` (0 disables),
`shell-blur-brightness`, and one switch per surface family. The module tracks
every named effect and disconnects every signal in `disable()`; popup menus are
picked up dynamically through `Main.uiGroup`'s `actor-added` signal.
