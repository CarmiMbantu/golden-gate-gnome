#!/usr/bin/env bash
set -euo pipefail

# Golden Gate GNOME - user-space installer for GG Core.
# This script does not modify system files and does not require sudo.

UUID="golden-gate-gnome@artdustudiolinux.dev"
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
SRC_DIR="$SCRIPT_DIR/core/extension"
DEST_DIR="$HOME/.local/share/gnome-shell/extensions/$UUID"
BACKUP_ROOT="$HOME/.local/share/golden-gate-gnome/backups"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"

log() { printf '[gg-install] %s\n' "$*"; }
warn() { printf '[gg-install] WARNING: %s\n' "$*" >&2; }
die() { printf '[gg-install] ERROR: %s\n' "$*" >&2; exit 1; }

command -v gnome-shell >/dev/null 2>&1 || die "gnome-shell not found. Install GNOME Shell first."
command -v gnome-extensions >/dev/null 2>&1 || die "gnome-extensions not found. Install gnome-shell-extensions tools."
command -v python3 >/dev/null 2>&1 || die "python3 is required for JSON validation."
command -v glib-compile-schemas >/dev/null 2>&1 || warn "glib-compile-schemas not found; GSettings schema may not be compiled."

[ -d "$SRC_DIR" ] || die "Source extension directory not found: $SRC_DIR"
[ -f "$SRC_DIR/metadata.json" ] || die "metadata.json missing in $SRC_DIR"

SHELL_VERSION="$(gnome-shell --version | awk '{print $3}' | cut -d. -f1)"
log "Detected GNOME Shell major version: ${SHELL_VERSION:-unknown}"

python3 -m json.tool "$SRC_DIR/metadata.json" >/dev/null || die "metadata.json is invalid JSON"

if command -v glib-compile-schemas >/dev/null 2>&1 && [ -d "$SRC_DIR/schemas" ]; then
  log "Compiling GSettings schemas..."
  glib-compile-schemas "$SRC_DIR/schemas" || die "Failed to compile GSettings schemas"
fi

if [ -d "$DEST_DIR" ]; then
  mkdir -p "$BACKUP_ROOT"
  BACKUP_PATH="$BACKUP_ROOT/$UUID-$TIMESTAMP"
  log "Existing installation found. Backing up to: $BACKUP_PATH"
  cp -a "$DEST_DIR" "$BACKUP_PATH"
fi

mkdir -p "$(dirname "$DEST_DIR")"
rm -rf "$DEST_DIR"
cp -a "$SRC_DIR" "$DEST_DIR"

log "Installed extension files to: $DEST_DIR"

# --- Install icon theme + generate GG icons for every installed app ---
ICON_DEST="$HOME/.local/share/icons/GoldenGate-Icons"
ICON_SRC="$SCRIPT_DIR/icons/GoldenGate-Icons"
GEN_SCRIPT="$SCRIPT_DIR/tools/generate-app-icons/generate_app_icons.py"

if [ -d "$ICON_SRC" ]; then
  mkdir -p "$(dirname "$ICON_DEST")"
  rm -rf "$ICON_DEST"
  cp -a "$ICON_SRC" "$ICON_DEST"
  log "Installed icon theme to: $ICON_DEST"
  if command -v python3 >/dev/null 2>&1 && [ -f "$GEN_SCRIPT" ]; then
    log "Generating GG icons for installed apps..."
    python3 "$GEN_SCRIPT" --theme "$ICON_DEST" || warn "Icon generation failed; theme still installed"
  fi
  if command -v gtk-update-icon-cache >/dev/null 2>&1; then
    gtk-update-icon-cache -f -t "$ICON_DEST" >/dev/null 2>&1 || warn "Icon cache update failed"
  fi
fi

if gnome-extensions enable "$UUID" >/dev/null 2>&1; then
  log "Extension enabled: $UUID"
else
  warn "Could not enable extension automatically. Enable it manually after login: gnome-extensions enable $UUID"
fi

log "Done."
log "On Wayland, you may need to log out and log back in for GNOME Shell to pick up extension changes."
log "Verify with: gnome-extensions info $UUID"
