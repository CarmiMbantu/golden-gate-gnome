# Design System — Golden Gate GNOME

## Goal

Provide shared visual tokens and glass presets for all GG modules, inspired by the KDE Golden Gate Official preset.

## Source mapping

Reference: `macos-golden-gate-liquid-kde/GLASS_PRESETS.md` (Golden Gate Official).

KDE/KWin exposes blur/refraction/magnify/RGB drift parameters that GNOME Shell/St cannot reproduce 1:1. We keep KDE reference values for traceability and provide a **GNOME approximation**:

| KDE concept | GNOME mapping |
|---|---|
| BlurStrength / refraction / magnify | Semi-transparent surfaces, layered gradients, soft borders (no true backdrop refraction in St CSS) |
| HighlightWidth/Strength | Top/border highlights, inset light borders |
| Gradient overlay | CSS linear gradients / rgba backgrounds |
| Brightness/Saturation | Tuned accent and surface colors |
| DarkGradientOverlay | Dark/light preset variants |

## Files

- `tokens/colors.json` — color palette and surfaces
- `tokens/radii.json` — border radii
- `tokens/motion.json` — durations/easing
- `tokens/shadows.json` — shadows
- `glass/presets.json` — KDE reference + GNOME mapped preset values
- `../core/extension/design/tokens.js` — runtime JS tokens
- `../core/extension/design/presets.js` — runtime JS presets

## Rule

When a token changes, update both the JSON source and the runtime JS module, then verify visually on GNOME.