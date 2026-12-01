#!/usr/bin/env python3
"""Generate GG-owned icons for every installed desktop app.

Strategy: instead of copying third-party/proprietary artwork, this scans
installed .desktop files and maps each app's Icon= name to one of several
original generic GG icons, chosen deterministically from a SHA-256 hash of
the app id. Same app always gets the same icon, on every machine.

Result: any newly installed app automatically gets a GG icon after running
this script (or via install.sh hook).
"""
from __future__ import annotations
import argparse, hashlib, os, shutil, subprocess, sys
from pathlib import Path

VARIANTS = 16

OUTER = "M 60.00,32.00 L 59.97,39.16 L 59.88,42.12 L 59.73,44.37 L 59.52,46.24 L 59.25,47.87 L 58.91,49.32 L 58.52,50.62 L 58.06,51.80 L 57.53,52.87 L 56.94,53.85 L 56.28,54.74 L 55.55,55.55 L 54.74,56.28 L 53.85,56.94 L 52.87,57.53 L 51.80,58.06 L 50.62,58.52 L 49.32,58.91 L 47.87,59.25 L 46.24,59.52 L 44.37,59.73 L 42.12,59.88 L 39.16,59.97 L 32.00,60.00 L 24.84,59.97 L 21.88,59.88 L 19.63,59.73 L 17.76,59.52 L 16.13,59.25 L 14.68,58.91 L 13.38,58.52 L 12.20,58.06 L 11.13,57.53 L 10.15,56.94 L 9.26,56.28 L 8.45,55.55 L 7.72,54.74 L 7.06,53.85 L 6.47,52.87 L 5.94,51.80 L 5.48,50.62 L 5.09,49.32 L 4.75,47.87 L 4.48,46.24 L 4.27,44.37 L 4.12,42.12 L 4.03,39.16 L 4.00,32.00 L 4.03,24.84 L 4.12,21.88 L 4.27,19.63 L 4.48,17.76 L 4.75,16.13 L 5.09,14.68 L 5.48,13.38 L 5.94,12.20 L 6.47,11.13 L 7.06,10.15 L 7.72,9.26 L 8.45,8.45 L 9.26,7.72 L 10.15,7.06 L 11.13,6.47 L 12.20,5.94 L 13.38,5.48 L 14.68,5.09 L 16.13,4.75 L 17.76,4.48 L 19.63,4.27 L 21.88,4.12 L 24.84,4.03 L 32.00,4.00 L 39.16,4.03 L 42.12,4.12 L 44.37,4.27 L 46.24,4.48 L 47.87,4.75 L 49.32,5.09 L 50.62,5.48 L 51.80,5.94 L 52.87,6.47 L 53.85,7.06 L 54.74,7.72 L 55.55,8.45 L 56.28,9.26 L 56.94,10.15 L 57.53,11.13 L 58.06,12.20 L 58.52,13.38 L 58.91,14.68 L 59.25,16.13 L 59.52,17.76 L 59.73,19.63 L 59.88,21.88 L 59.97,24.84 Z"
INNER = "M 57.50,32.00 L 57.47,38.52 L 57.39,41.21 L 57.25,43.26 L 57.06,44.97 L 56.81,46.46 L 56.51,47.77 L 56.15,48.96 L 55.73,50.03 L 55.25,51.01 L 54.71,51.90 L 54.11,52.71 L 53.44,53.44 L 52.71,54.11 L 51.90,54.71 L 51.01,55.25 L 50.03,55.73 L 48.96,56.15 L 47.77,56.51 L 46.46,56.81 L 44.97,57.06 L 43.26,57.25 L 41.21,57.39 L 38.52,57.47 L 32.00,57.50 L 25.48,57.47 L 22.79,57.39 L 20.74,57.25 L 19.03,57.06 L 17.54,56.81 L 16.23,56.51 L 15.04,56.15 L 13.97,55.73 L 12.99,55.25 L 12.10,54.71 L 11.29,54.11 L 10.56,53.44 L 9.89,52.71 L 9.29,51.90 L 8.75,51.01 L 8.27,50.03 L 7.85,48.96 L 7.49,47.77 L 7.19,46.46 L 6.94,44.97 L 6.75,43.26 L 6.61,41.21 L 6.53,38.52 L 6.50,32.00 L 6.53,25.48 L 6.61,22.79 L 6.75,20.74 L 6.94,19.03 L 7.19,17.54 L 7.49,16.23 L 7.85,15.04 L 8.27,13.97 L 8.75,12.99 L 9.29,12.10 L 9.89,11.29 L 10.56,10.56 L 11.29,9.89 L 12.10,9.29 L 12.99,8.75 L 13.97,8.27 L 15.04,7.85 L 16.23,7.49 L 17.54,7.19 L 19.03,6.94 L 20.74,6.75 L 22.79,6.61 L 25.48,6.53 L 32.00,6.50 L 38.52,6.53 L 41.21,6.61 L 43.26,6.75 L 44.97,6.94 L 46.46,7.19 L 47.77,7.49 L 48.96,7.85 L 50.03,8.27 L 51.01,8.75 L 51.90,9.29 L 52.71,9.89 L 53.44,10.56 L 54.11,11.29 L 54.71,12.10 L 55.25,12.99 L 55.73,13.97 L 56.15,15.04 L 56.51,16.23 L 56.81,17.54 L 57.06,19.03 L 57.25,20.74 L 57.39,22.79 L 57.47,25.48 Z"

PAIRS = [
    ("#4FC3F7", "#1565C0"), ("#81C784", "#2E7D32"), ("#FFB74D", "#EF6C00"),
    ("#BA68C8", "#6A1B9A"), ("#F06292", "#AD1457"), ("#4DD0E1", "#00838F"),
    ("#AED581", "#558B2F"), ("#FFF176", "#F9A825"), ("#9575CD", "#4527A0"),
    ("#4DB6AC", "#00695C"), ("#90A4AE", "#455A64"), ("#FF8A65", "#BF360C"),
    ("#7986CB", "#283593"), ("#A1887F", "#5D4037"), ("#E57373", "#B71C1C"),
    ("#64B5F6", "#0D47A1"),
]

GLYPHS = [
    '<circle cx="32" cy="32" r="10" fill="{w}" stroke="none"/><circle cx="32" cy="32" r="4" fill="{c2}" stroke="none"/>',
    '<rect x="22" y="22" width="20" height="20" rx="4" fill="{w}" stroke="none"/><rect x="28" y="28" width="8" height="8" rx="2" fill="{c2}" stroke="none"/>',
    '<path d="M32 18l14 8v12l-14 8-14-8V26z" fill="{w}" stroke="none"/><path d="M32 26l7 4v4l-7 4-7-4v-4z" fill="{c2}" stroke="none"/>',
    '<path d="M22 42L32 20l10 22z" fill="{w}" stroke="none"/><circle cx="32" cy="34" r="3" fill="{c2}" stroke="none"/>',
    '<g fill="none" stroke="{w}" stroke-width="3" stroke-linecap="round"><circle cx="32" cy="32" r="11"/><path d="M32 21v11l8 5"/></g>',
    '<g fill="{w}" stroke="none"><rect x="20" y="24" width="24" height="16" rx="3"/><rect x="28" y="20" width="8" height="4" rx="1"/></g>',
    '<g fill="none" stroke="{w}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 40l12-20 12 20z"/><path d="M26 36h12"/></g>',
    '<g fill="{w}" stroke="none"><circle cx="26" cy="32" r="6"/><circle cx="38" cy="32" r="6"/><rect x="26" y="29" width="12" height="6"/></g>',
    '<g fill="{w}" stroke="none"><path d="M32 20a12 12 0 1 0 0 24 12 12 0 1 0 0-24m0 5a7 7 0 1 1 0 14 7 7 0 1 1 0-14"/><circle cx="32" cy="32" r="3" fill="{c2}"/></g>',
    '<g fill="none" stroke="{w}" stroke-width="2.6" stroke-linecap="round"><path d="M22 38c4-10 16-10 20 0"/><path d="M26 43h12"/><circle cx="32" cy="25" r="4" fill="{w}" stroke="none"/></g>',
]

def variant_svg(i: int) -> str:
    c1, c2 = PAIRS[i % len(PAIRS)]
    glyph = GLYPHS[i % len(GLYPHS)].format(w='rgba(255,255,255,0.94)', c2=c2)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <!-- Original Golden Gate generic app icon #{i}. Deterministic fallback. SPDX-License-Identifier: CC0-1.0 -->
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="{c1}"/><stop offset="100%" stop-color="{c2}"/></linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="rgba(255,255,255,0.28)"/><stop offset="45%" stop-color="rgba(255,255,255,0.05)"/><stop offset="100%" stop-color="rgba(0,0,0,0.18)"/></linearGradient>
  </defs>
  <path d="{OUTER}" fill="url(#bg)"/>
  <path d="{OUTER}" fill="url(#glass)"/>
  <path d="{INNER}" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
  {glyph}
</svg>
'''

def pick(name: str) -> int:
    return int(hashlib.sha256(name.encode('utf-8')).hexdigest()[:8], 16) % VARIANTS

def desktop_icon_names():
    roots = [Path('/usr/share/applications'), Path('/usr/local/share/applications'),
             Path.home()/'.local/share/applications']
    names = set()
    for root in roots:
        if not root.is_dir():
            continue
        for f in root.glob('*.desktop'):
            try:
                for line in f.read_text(encoding='utf-8', errors='ignore').splitlines():
                    if line.startswith('Icon='):
                        v = line.split('=',1)[1].strip()
                        if v and not v.startswith('/') and ' ' not in v:
                            names.add(v)
                        break
            except OSError:
                pass
    return sorted(names)

def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('--theme', required=True, type=Path, help='Path to GoldenGate-Icons theme')
    ap.add_argument('--cache', action='store_true', help='Regenerate gtk icon cache')
    args = ap.parse_args()
    apps = args.theme/'scalable/apps'
    apps.mkdir(parents=True, exist_ok=True)
    for i in range(VARIANTS):
        (apps/f'gg-generic-{i:02d}.svg').write_text(variant_svg(i), encoding='utf-8')
    names = desktop_icon_names()
    made = 0
    for name in names:
        for nm in {name, name.split('.')[-1]}:
            if not nm or nm.startswith('.'):
                continue
            target = apps/f'{nm}.svg'
            if target.exists() or target.is_symlink():
                continue
            variant = f'gg-generic-{pick(nm):02d}.svg'
            try:
                os.symlink(variant, target)
                made += 1
            except OSError:
                pass
    if args.cache:
        subprocess.run(['gtk-update-icon-cache','-f','-t',str(args.theme)], check=False)
    print(f'Generated {VARIANTS} GG variants, {made} app aliases from {len(names)} desktop icons')
    return 0

if __name__ == '__main__':
    sys.exit(main())
