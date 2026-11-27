# Changelog

## 0.12.0 - 2026-11-27

- **Unified indicator rendering**: `dot`, `dots`, `line` and `none` now share one state machine (`_refreshStates()` / `_updateIndicator()`), so running/focused/launch reactions are identical for every style. Focus and window changes no longer rebuild the whole dock.
- **`dots` style**: one indicator dot per open window (capped at 4). `none` keeps an invisible marker so icon geometry never shifts.
- **Tunable launch bounce**: `dock-launch-scale`, `dock-launch-bounce` (wobble angle) and `dock-launch-duration` control the icon bounce before the window appears.
- **Docs**: French course section and English contributor section describe the dock effects and where to change them.

## 0.11.0 - 2026-11-27

- **Launch animation**: clicking a dock app now bounces/wobbles its icon before activating the app/window (`dock-launch-animation`, follows the animation profile).
- **Indicator style**: dot / line / none (`dock-indicator-style`).
- **Dodge**: hide the dock when the focused window is maximized/fullscreen (`dock-dodge`).
- **Autohide speed**: configurable hide/show easing speed (`dock-autohide-speed`).
- Timers are tracked and cleaned up in `disable()`.

## 0.10.0 - 2026-11-27

- **Preferences reorganized** into dedicated pages/sections: Topbar, Dock (Layout / Appearance / Behavior), Modules, Animations, About.
- **Wider tolerance**: edge margin 0-120 (0 = flush to screen edge), padding 0-64, spacing 0-48, icon size 20-96, radius 0-64, blur 0-100, magnification 1-2.5. Zero blur now removes the effect entirely.
- **Native dash**: `hide-native-dash` setting hides the built-in GNOME dash while GG Dock is active and restores it on disable.
- **Autohide**: `dock-autohide` setting hides the dock until the pointer approaches its screen edge.

## 0.9.0 - 2026-11-27

- **Dock settings expanded**: spacing, padding, edge margin, magnification, running indicator toggle, position (bottom/left/right).
- Dock layout/animation updated to respect position and magnification settings.

## 0.8.0 - 2026-11-27

- **Module toggles**: preferences now allow enabling/disabling Topbar and Dock modules; core syncs `enabled-modules` live.
- Module registry/core: added `isEnabled`, `enabledCount`, `modules` helpers and selective module sync.

## 0.7.1 - 2026-11-27

- **Animations setting**: added `animation-profile` (none/subtle/dynamic) in preferences.
- Dock hover and dock appear animations respect the selected profile (dynamic uses a bouncy/call-like ease).

## 0.7.0 - 2026-11-27

- **Topbar refinement**: brighter liquid-glass gradient, cleaner highlights, tuned shadows/borders.
- **Settings expanded**: added topbar brightness, dock brightness, and dock icon size; all applied live.
- Dock icon size setting triggers rebuild for immediate feedback.

## 0.6.2 - 2026-11-27

- Dock: remove visible item boxes/backgrounds around icons; keep hover subtle and running dot indicator.

## 0.6.1 - 2026-11-27

- Dock visual polish: stronger glass highlights, refined spacing/shadow, hover scale animation, focus/app-state signal updates.

## 0.6.0 - 2026-11-27

- **GG Dock MVP**: new dock module with favorites + running apps, click to activate/minimize, running/focused indicators, and scoped Golden Gate styling.
- Dock uses best-effort `Shell.BlurEffect` (BACKGROUND) with cleanup on disable.
- **Settings**: added dock blur/opacity/radius controls in GSettings + prefs, applied live.
- Added dock module to registry and smoke checks.

## 0.5.0 - 2026-11-27

- **Settings**: added GSettings keys and `prefs.js` (GTK4/Adw) for topbar blur, opacity, and button radius.
- Topbar module now listens to settings changes and applies them live.

## 0.4.5 - 2026-11-27

- Topbar polish: warmer Golden Gate tint, subtle gold bottom border, stronger text contrast.

## 0.4.4 - 2026-11-27

- Topbar glass tuning: stronger blur (sigma/radius 30), lighter translucency, top highlight border, adjusted gradient for liquid-glass feel.

## 0.4.3 - 2026-11-27

- Topbar blur fix: robust Shell.BlurEffect setup (sigma/radius), explicit console logs, simplified box-shadow to avoid GNOME Shell CSS warnings.

## 0.4.2 - 2026-11-27

- Topbar glass pass: add best-effort `Shell.BlurEffect` (BACKGROUND mode) with CSS fallback; increase panel translucency for real glass feel.

## 0.4.1 - 2026-11-27

- Topbar fidelity pass: gradient glass background, refined button spacing/radius, stronger hover/active states, clock weight, icon shadows.

## 0.4.0 - 2026-11-27

- **GG Topbar MVP**: new module (`modules/topbar.js`) registered through module registry.
- Adds `gg-topbar` class to `Main.panel` on enable and removes it on disable.
- Golden Gate glass styling for panel/buttons/hover states (scoped CSS).

## 0.3.0 - 2026-11-27

- **Design System v0.1**: Golden Gate Official tokens (colors, radii, motion, shadows), glass preset mapped from KDE GLASS_PRESETS.md, GNOME CSS approximation.
- **Core robuste**: GSettings schema, diagnostics logger, module registry, conflict detection for known GNOME extensions.
- Top bar menu now shows active preset, module count, and conflict status.
- Installer compiles GSettings schemas when available.

## 0.2.0 - 2026-11-27

- Initial GG Core foundation scaffold.
- GNOME Shell 48 extension entry point (`extension.js`) and core (`core.js`).
- Top bar indicator with status menu.
- User-space install/uninstall scripts.
- Bilingual documentation starter (FR/EN).
- Smoke test script for static checks.

