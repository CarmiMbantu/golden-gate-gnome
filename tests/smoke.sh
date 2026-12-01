#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
fail=0

pass() { printf '[PASS] %s\n' "$*"; }
bad()  { printf '[FAIL] %s\n' "$*"; fail=1; }

check_file() {
  local f="$1"
  if [ -f "$ROOT/$f" ]; then pass "exists: $f"; else bad "missing: $f"; fi
}

check_file "README.md"
check_file "LICENSE"
check_file "install.sh"
check_file "uninstall.sh"
check_file "core/extension/metadata.json"
check_file "core/extension/extension.js"
check_file "core/extension/core.js"
check_file "core/extension/stylesheet.css"
check_file "core/extension/design/tokens.js"
check_file "core/extension/design/presets.js"
check_file "core/extension/design/prefsStyles.js"
check_file "core/extension/lib/logger.js"
check_file "core/extension/lib/minimizeEffects.js"
check_file "core/extension/lib/windowThumbnails.js"
check_file "core/extension/lib/moduleRegistry.js"
check_file "core/extension/lib/conflicts.js"
check_file "core/extension/modules/topbar.js"
check_file "core/extension/modules/dock.js"
check_file "core/extension/modules/windowControls.js"
check_file "core/extension/modules/shellBlur.js"
check_file "core/extension/prefs.js"
check_file "core/extension/schemas/org.gnome.shell.extensions.golden-gate-gnome.gschema.xml"
check_file "docs/fr/README.md"
check_file "docs/en/README.md"
check_file "docs/en/unification.md"
check_file "docs/en/reference-mapping.md"
check_file "docs/en/verification-checklist.md"
check_file "design-system/tokens/tokens.css"
check_file "design-system/tokens/borders.json"
check_file "design-system/tokens/typography.json"
check_file "design-system/tokens/geometry.json"
check_file "themes/GoldenGate/index.theme"
check_file "themes/GoldenGate/gnome-shell/gnome-shell.css"
check_file "themes/GoldenGate/gtk-3.0/gtk.css"
check_file "themes/GoldenGate/gtk-4.0/gtk.css"
check_file "icons/GoldenGate-Icons/index.theme"
check_file "icons/GoldenGate-Icons/scalable/actions/system-search-symbolic.svg"
check_file "icons/GoldenGate-Icons/scalable/status/golden-gate-control-center-symbolic.svg"
check_file "icons/GoldenGate-Icons/scalable/places/user-trash.svg"
check_file "icons/GoldenGate-Icons/scalable/places/user-trash-full.svg"
check_file "icons/GoldenGate-Icons/scalable/apps/gg-app-template.svg"
check_file "assets/icons/GoldenGate-Icons/index.theme"
check_file "assets/icons/GoldenGate-Icons/scalable/apps/gg-app-template.svg"

if command -v python3 >/dev/null 2>&1; then
  if python3 -m json.tool "$ROOT/core/extension/metadata.json" >/dev/null 2>&1; then
    pass "json: metadata.json valid"
  else
    bad "json: metadata.json invalid"
  fi
  python3 - "$ROOT/core/extension/metadata.json" <<'PY'
import json, sys
p=sys.argv[1]
d=json.load(open(p))
req=["uuid","name","description","shell-version","version","version-name"]
missing=[k for k in req if k not in d]
if missing:
    print("[FAIL] metadata missing keys: "+", ".join(missing))
    sys.exit(1)
if d.get("uuid") != "golden-gate-gnome@artdustudiolinux.dev":
    print("[FAIL] metadata uuid mismatch")
    sys.exit(1)
if "48" not in d.get("shell-version", []):
    print("[FAIL] metadata must declare GNOME 48 while 48 is the tested target")
    sys.exit(1)
print("[PASS] metadata: required fields present")
PY
  [ $? -eq 0 ] || fail=1

  python3 - "$ROOT/design-system/tokens/geometry.json" "$ROOT/core/extension/schemas/org.gnome.shell.extensions.golden-gate-gnome.gschema.xml" <<'PY'
import json, re, sys
geo = json.load(open(sys.argv[1]))
dock = geo.get("dock", {})
menu = geo.get("menu", {})
expect = {
    "iconSize": 39, "edgeMargin": 0, "spacing": 4,
    "magnification": 1.09, "safeArea": 56, "trashArtworkHeight": 53,
}
for k, v in expect.items():
    if dock.get(k) != v:
        print(f"[FAIL] geometry dock.{k} = {dock.get(k)!r}, expected {v!r}")
        sys.exit(1)
if menu.get("cornerExtent") != 17 or menu.get("contentInset") != 5 or menu.get("selectedRowRadius") != 8:
    print("[FAIL] geometry menu corner/inset/radius mismatch")
    sys.exit(1)
schema = open(sys.argv[2]).read()
def default_of(key):
    m = re.search(r'<key name="%s"[^>]*>\s*<default>([^<]+)</default>' % re.escape(key), schema)
    return m.group(1).strip() if m else None
schema_expect = {
    "dock-icon-size": "39", "dock-spacing": "4",
    "dock-edge-margin": "0", "dock-magnification": "1.09",
    "topbar-menu-icon": "'golden-gate-symbolic'",
}
for k, v in schema_expect.items():
    if default_of(k) != v:
        print(f"[FAIL] gschema {k} default = {default_of(k)!r}, expected {v!r}")
        sys.exit(1)
print("[PASS] geometry tokens and gschema defaults aligned")
PY
  [ $? -eq 0 ] || fail=1
else
  bad "python3 not found; cannot validate JSON"
fi

for shf in install.sh uninstall.sh tests/smoke.sh; do
  if bash -n "$ROOT/$shf" 2>/dev/null; then pass "bash -n: $shf"; else bad "bash -n: $shf"; fi
done

# Basic static sanity checks for JS files (no GJS module resolver here).
for jsf in core/extension/extension.js core/extension/core.js; do
  if grep -q "enable()" "$ROOT/$jsf" && grep -q "disable()" "$ROOT/$jsf"; then
    pass "lifecycle markers: $jsf"
  else
    bad "lifecycle markers missing: $jsf"
  fi
done

if grep -q "destroy()" "$ROOT/core/extension/core.js" && grep -q "disconnect" "$ROOT/core/extension/core.js"; then
  pass "cleanup markers: core.js"
else
  bad "cleanup markers missing: core.js"
fi

if grep -q "GGShellBlurModule" "$ROOT/core/extension/core.js" &&
   grep -q "shell-blur" "$ROOT/core/extension/schemas/org.gnome.shell.extensions.golden-gate-gnome.gschema.xml" &&
   grep -q "_removeAllEffects" "$ROOT/core/extension/modules/shellBlur.js" &&
   grep -q "actor-added" "$ROOT/core/extension/modules/shellBlur.js"; then
  pass "shell blur module markers"
else
  bad "shell blur module markers missing"
fi

if grep -q "_appLabelButton" "$ROOT/core/extension/modules/topbar.js" &&
   grep -q "_menuBarButtons" "$ROOT/core/extension/modules/topbar.js" &&
   grep -q "_wifiButton" "$ROOT/core/extension/modules/topbar.js" &&
   grep -q "_batteryButton" "$ROOT/core/extension/modules/topbar.js" &&
   grep -q "leftOrder.forEach" "$ROOT/core/extension/modules/topbar.js" &&
   grep -q "rightOrder.forEach" "$ROOT/core/extension/modules/topbar.js"; then
  pass "strict topbar layout markers"
else
  bad "strict topbar layout markers missing"
fi

if grep -q "_removeNativeIntruders" "$ROOT/core/extension/modules/topbar.js" &&
   grep -q "workspace-dot" "$ROOT/core/extension/modules/topbar.js" &&
   grep -q "_wrapPopupMenu" "$ROOT/core/extension/modules/topbar.js" &&
   grep -q "_applyPopupConstraints" "$ROOT/core/extension/modules/topbar.js" &&
   grep -q "_buildCustomControlCenter" "$ROOT/core/extension/modules/topbar.js" &&
   grep -q "MprisSource" "$ROOT/core/extension/modules/topbar.js"; then
  pass "centre-artifact, popover scroll and control-centre markers"
else
  bad "centre-artifact/popover/control-centre markers missing"
fi

if grep -q "gg-topbar-menubar-label" "$ROOT/core/extension/stylesheet.css" &&
   grep -q "gg-topbar-control-icon" "$ROOT/core/extension/stylesheet.css" &&
   grep -q "gg-topbar-popover-scroll" "$ROOT/core/extension/stylesheet.css" &&
   grep -q "workspace-dot" "$ROOT/core/extension/stylesheet.css" &&
   grep -q "gg-cc-root" "$ROOT/core/extension/stylesheet.css" &&
   grep -q "gg-cc-media-tile" "$ROOT/core/extension/stylesheet.css"; then
  pass "topbar/liquid control-centre CSS markers"
else
  bad "topbar CSS markers missing"
fi

if [ "$fail" -eq 0 ]; then
  printf '\nAll smoke checks passed.\n'
  exit 0
fi
printf '\nSmoke checks failed.\n'
exit 1
