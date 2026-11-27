#!/usr/bin/env bash
set -euo pipefail

# Golden Gate GNOME - user-space uninstaller for GG Core.
# Removes only the Golden Gate extension from the user profile.

UUID="golden-gate-gnome@artdustudiolinux.dev"
DEST_DIR="$HOME/.local/share/gnome-shell/extensions/$UUID"
BACKUP_ROOT="$HOME/.local/share/golden-gate-gnome/backups"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"

log() { printf '[gg-uninstall] %s\n' "$*"; }
warn() { printf '[gg-uninstall] WARNING: %s\n' "$*" >&2; }

if command -v gnome-extensions >/dev/null 2>&1; then
  if gnome-extensions disable "$UUID" >/dev/null 2>&1; then
    log "Extension disabled: $UUID"
  else
    warn "Extension was not disabled (it may already be disabled or not installed)."
  fi
else
  warn "gnome-extensions command not found; skipping disable step."
fi

if [ -d "$DEST_DIR" ]; then
  mkdir -p "$BACKUP_ROOT"
  BACKUP_PATH="$BACKUP_ROOT/$UUID-uninstall-$TIMESTAMP"
  cp -a "$DEST_DIR" "$BACKUP_PATH"
  rm -rf "$DEST_DIR"
  log "Removed: $DEST_DIR"
  log "Backup kept at: $BACKUP_PATH"
else
  log "Nothing to remove at: $DEST_DIR"
fi

log "Done. Log out/in if GNOME Shell still shows stale extension state."
