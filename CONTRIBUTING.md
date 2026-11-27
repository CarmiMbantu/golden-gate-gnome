# Contributing to Golden Gate GNOME

## Principles

- Keep changes small, testable, and reversible.
- Prefer GNOME-native APIs and user-space installation.
- Clean up all Shell objects/signals in `disable()`.
- Document user-facing behavior in FR and EN when possible.

## Development workflow

1. Create a branch: `feature/<name>` or `fix/<name>`.
2. Make the change.
3. Run static checks: `./tests/smoke.sh`.
4. Test on GNOME 48 (Wayland first), then document results.
5. Open a PR with screenshots/logs for UI changes.

## Commit style

Use clear, scoped commit messages, e.g. `core: add GG indicator lifecycle cleanup`.
