# Design System — Golden Gate GNOME

## Goal

Provide shared visual tokens and glass presets for all GG modules, inspired by the KDE Golden Gate Official preset and mapped to a macOS Liquid Glass language.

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

- `tokens/colors.json` — palette, surfaces, status colors
- `tokens/radii.json` — border radii (`xs..pill`, `window`, `control`)
- `tokens/motion.json` — durations and easings
- `tokens/shadows.json` — light/dark shadows
- `tokens/borders.json` — border widths and specular styles
- `tokens/typography.json` — UI/mono families, sizes, weights
- `tokens/tokens.css` — shared CSS custom properties for GTK3/GTK4 themes
- `glass/presets.json` — KDE reference + GNOME mapped preset values
- `../core/extension/design/tokens.js` — runtime JS tokens
- `../core/extension/design/presets.js` — runtime JS presets
- `../core/extension/design/prefsStyles.js` — GTK4 prefs Liquid Glass controls

## Rule

When a token changes, update the JSON source, `tokens/tokens.css`, and the runtime JS module, then verify visually on GNOME.
