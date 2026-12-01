#!/usr/bin/env python3
"""Import licensed icons into a Golden Gate icon theme.

This tool intentionally requires license metadata for every imported file.
It does not download icons.

Only the permissive license allowlist below is accepted. Code is GPL-3.0;
third-party icons keep their own permissive license and are credited in
GENERATED-LICENSES.md.
"""
from __future__ import annotations
import argparse, json, shutil, sys
from pathlib import Path

REQUIRED = {"file", "target", "license", "source", "author"}

# Strict allowlist agreed for GG: permissive licenses only.
ALLOWED_LICENSES = {
    "CC0-1.0",
    "CC-BY-4.0",
    "MIT",
    "Apache-2.0",
    "ISC",
    "BSD-2-Clause",
    "BSD-3-Clause",
}


def render_licenses(entries: list[dict]) -> str:
    lines = [
        "# Third-party icon licenses (generated)",
        "",
        "These assets keep their original permissive license. They are not",
        "relicensed to GPL-3.0. Source code is GPL-3.0-or-later (see root LICENSE).",
        "",
        "| File | License | Author | Source |",
        "| --- | --- | --- | --- |",
    ]
    for e in entries:
        target = e.get("target_normalized") or e.get("target", "")
        lines.append(
            "| `{target}` | {license} | {author} | {source} |".format(
                target=target,
                license=e.get("license", ""),
                author=e.get("author", ""),
                source=e.get("source", ""),
            )
        )
    lines.append("")
    return "\n".join(lines)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", required=True, type=Path)
    ap.add_argument("--manifest", required=True, type=Path)
    ap.add_argument("--theme", required=True, type=Path)
    ap.add_argument(
        "--allow-license",
        action="append",
        default=[],
        help="(discouraged) add a verified-compatible SPDX license to the allowlist",
    )
    args = ap.parse_args()
    allowed = set(ALLOWED_LICENSES) | set(args.allow_license)

    manifest = json.loads(args.manifest.read_text(encoding="utf-8"))
    if not isinstance(manifest, list):
        raise SystemExit("manifest must be a JSON array")
    theme = args.theme.resolve()
    source = args.source.resolve()
    imported = []
    for i, entry in enumerate(manifest):
        if not isinstance(entry, dict):
            raise SystemExit(f"entry {i}: must be object")
        missing = REQUIRED - set(entry)
        if missing:
            raise SystemExit(f"entry {i}: missing {sorted(missing)}")
        lic = entry["license"]
        if lic not in allowed:
            raise SystemExit(
                f"entry {i}: license {lic!r} not in allowlist "
                f"({', '.join(sorted(ALLOWED_LICENSES))})"
            )
        src = (source / entry["file"]).resolve()
        if source not in src.parents and src != source:
            raise SystemExit(f"entry {i}: source escapes source dir")
        if not src.exists():
            raise SystemExit(f"entry {i}: missing source file {src}")
        target = (theme / entry["target"]).resolve()
        if theme not in target.parents:
            raise SystemExit(f"entry {i}: target escapes theme dir")
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, target)
        record = dict(entry)
        record["target_normalized"] = str(target.relative_to(theme))
        imported.append(record)

    out = theme / "IMPORT-MANIFEST.json"
    existing = []
    if out.exists():
        try:
            existing = json.loads(out.read_text(encoding="utf-8"))
            if not isinstance(existing, list):
                existing = []
        except Exception:
            existing = []
    existing.extend(imported)
    out.write_text(json.dumps(existing, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    licenses_path = theme / "GENERATED-LICENSES.md"
    licenses_path.write_text(render_licenses(existing), encoding="utf-8")

    print(f"Imported {len(imported)} icons into {theme}")
    print(f"Wrote {out}")
    print(f"Wrote {licenses_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
