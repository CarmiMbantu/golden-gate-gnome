#!/usr/bin/env python3
"""Install a locally downloaded icon pack as a PERSONAL icon theme.

The pack is NOT bundled into the Golden Gate repository. It stays on this
machine under ~/.local/share/icons/GoldenGate-Imported/. This is for personal
use of files the user downloaded; do not redistribute those assets.

The script normalizes macosicons-style filenames (low_res_<Name>_<id>-<hash>)
and maps them to installed desktop application icon names.
"""
from __future__ import annotations
import argparse, os, re, shutil, subprocess, sys, zipfile
from pathlib import Path

SIZE = '256x256'
TRAIL = re.compile(r'_[A-Za-z0-9]{8,12}-[0-9a-f]{8,}$')

def normalize(stem: str) -> str:
    s = stem
    if s.startswith('low_res_'):
        s = s[8:]
    s = TRAIL.sub('', s)
    s = s.replace('__', '-').replace('_', '-')
    s = re.sub(r'[^A-Za-z0-9.\-]+', '-', s)
    s = re.sub(r'-+', '-', s).strip('-')
    return s.lower()

def alnum(s: str) -> str:
    return re.sub(r'[^a-z0-9]', '', s.lower())

# Explicit aliases: Linux desktop Icon= names -> macosicons pack keys.
# Only unambiguous matches are listed; symbolic/internal icons are skipped.
APP_ALIASES = {
    'org.gnome.Nautilus': 'finder-golden-gate',
    'firefox-esr': 'firefox',
    'claude-desktop': 'claude',
    'libreoffice': 'libreoffice',
    'libreoffice-calc': 'libreoffice',
    'libreoffice-draw': 'libreoffice',
    'libreoffice-impress': 'libreoffice',
    'libreoffice-math': 'libreoffice',
    'libreoffice-startcenter': 'libreoffice',
    'libreoffice-writer': 'libreoffice',
    'org.gnome.SystemMonitor': 'activity-monitor',
    'org.gnome.FileRoller': 'archiver',
    'org.gnome.clocks': 'clock-macos-golden-gate',
    'org.gnome.Terminal.Preferences': 'terminal',
    'org.gnome.Tour': 'finder-golden-gate',
    'evolution': 'mail',
    'org.gnome.Evolution-alarm-notify': 'mail',
    'gvim': 'vim',
    'kwalletmanager': 'keychain',
    'org.gnome.Characters': 'characters',
    'org.gnome.Connections': 'remote-desktop',
    'org.gnome.DiskUtility': 'disk-utility',
    'org.gnome.Evince': 'preview',
    'org.gnome.Snapshot': 'camera',
    'org.gnome.SoundRecorder': 'voice-memo',
    'org.gnome.TextEditor': 'text-editor',
    'org.gnome.Yelp': 'help',
    'org.gnome.baobab': 'disk-utility',
    'org.gnome.seahorse.Application': 'keychain',
    'org.gnome.tweaks': 'tweaks',
    'system-software-install': 'app-store',
}

def desktop_icons():
    roots = [Path('/usr/share/applications'), Path('/usr/local/share/applications'),
             Path.home()/'.local/share/applications']
    out = set()
    for root in roots:
        if not root.is_dir():
            continue
        for f in root.glob('*.desktop'):
            try:
                for line in f.read_text(encoding='utf-8', errors='ignore').splitlines():
                    if line.startswith('Icon='):
                        v = line.split('=',1)[1].strip()
                        if v and not v.startswith('/') and ' ' not in v:
                            out.add(v)
                        break
            except OSError:
                pass
    return sorted(out)

def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('--zip', required=True, type=Path, help='Downloaded icon pack zip')
    ap.add_argument('--dest', default=Path.home()/'.local/share/icons/GoldenGate-Imported', type=Path)
    ap.add_argument('--activate', action='store_true', help='Set as current icon theme')
    args = ap.parse_args()
    if not args.zip.exists():
        raise SystemExit(f'zip not found: {args.zip}')
    dest = args.dest.resolve()
    apps = dest/SIZE/'apps'
    apps.mkdir(parents=True, exist_ok=True)

    staged = Path('/tmp/opencode/gg-import-stage')
    if staged.exists():
        shutil.rmtree(staged)
    staged.mkdir(parents=True)
    with zipfile.ZipFile(args.zip) as z:
        z.extractall(staged)

    pngs = {}
    for src in staged.rglob('*.png'):
        key = normalize(src.stem)
        if not key:
            continue
        target = apps/f'{key}.png'
        if key not in pngs:
            shutil.copy2(src, target)
            pngs[key] = target

    (dest/'index.theme').write_text(
        '[Icon Theme]\n'
        'Name=GoldenGate-Imported\n'
        'Comment=Locally downloaded icons (personal use, not redistributed)\n'
        'Inherits=GoldenGate-Icons,Adwaita,hicolor\n'
        f'Directories={SIZE}/apps\n\n'
        f'[{SIZE}/apps]\nSize=256\nType=Fixed\nContext=Applications\n',
        encoding='utf-8')

    icons = desktop_icons()
    mapped = 0
    for icon in icons:
        link = apps/f'{icon}.png'
        if link.is_symlink():
            link.unlink()
        if link.exists() or (apps/f'{icon}.svg').is_symlink():
            continue
        best = APP_ALIASES.get(icon)
        if best and best not in pngs:
            best = None
        if not best:
            short = alnum(icon.split('.')[-1])
            if len(short) < 3:
                continue
            for key in pngs:
                k = alnum(key)
                if not k:
                    continue
                if k == short or (short in k and len(short) >= 4):
                    if best is None or len(k) < len(alnum(best)):
                        best = key
        if best:
            link = apps/f'{icon}.png'
            if not link.exists():
                try:
                    os.symlink(f'{best}.png', link)
                    mapped += 1
                except OSError:
                    pass

    if shutil.which('gtk-update-icon-cache'):
        subprocess.run(['gtk-update-icon-cache','-f','-t',str(dest)], check=False)

    if args.activate:
        subprocess.run(['gsettings','set','org.gnome.desktop.interface','icon-theme',
                        'GoldenGate-Imported'], check=False)

    print(f'Installed {len(pngs)} PNGs into {apps}')
    print(f'Mapped {mapped} desktop app icons')
    print(f'Theme: {dest}')
    if not args.activate:
        print("Activate with: gsettings set org.gnome.desktop.interface icon-theme 'GoldenGate-Imported'")
    return 0

if __name__ == '__main__':
    sys.exit(main())
