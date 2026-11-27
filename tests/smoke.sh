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
check_file "core/extension/lib/logger.js"
check_file "core/extension/lib/moduleRegistry.js"
check_file "core/extension/lib/conflicts.js"
check_file "core/extension/modules/topbar.js"
check_file "core/extension/modules/dock.js"
check_file "core/extension/prefs.js"
check_file "core/extension/schemas/org.gnome.shell.extensions.golden-gate-gnome.gschema.xml"
check_file "docs/fr/README.md"
check_file "docs/en/README.md"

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

if [ "$fail" -eq 0 ]; then
  printf '\nAll smoke checks passed.\n'
  exit 0
fi
printf '\nSmoke checks failed.\n'
exit 1
