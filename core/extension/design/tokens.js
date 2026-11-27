/**
 * Golden Gate GNOME design tokens (GG Core).
 * Source of truth mirrors design-system/tokens/*.json.
 * Keep values in sync when updating the design system.
 */
export const GG_TOKENS = Object.freeze({
  version: '0.1.0',
  accent: Object.freeze({
    gold: '#F5B041',
    goldSoft: '#F5D27A',
    goldDeep: '#C98A1F',
    amber: '#FFB84D',
  }),
  radii: Object.freeze({
    xs: 6,
    sm: 10,
    md: 14,
    lg: 20,
    xl: 28,
    pill: 999,
  }),
  motion: Object.freeze({
    fast: 120,
    normal: 220,
    slow: 320,
    emphasis: 480,
  }),
  status: Object.freeze({
    success: '#7ED957',
    warning: '#FFB84D',
    danger: '#FF6B6B',
    info: '#6EC6FF',
  }),
});
