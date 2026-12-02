"""Zips the deck for colleagues, Windows and Mac alike.

A zip made by Windows Explorer drops the "executable" permission, so on a Mac
the .command launcher and the bundled Node would not run. This writes the zip
itself and marks those files executable inside it.

    python tools/make-release-zip.py [output.zip]
"""
import os, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(ROOT), 'NGI Presentation.zip')
SKIP_ANYWHERE = {'.git', 'node_modules'}
SKIP_PATHS = {'Videos', 'Photos', 'Code', 'backend/data/backups'}  # the first three are generated copies of the library
SKIP_FILES = {'sessions.json'}
EXEC = {'START PRESENTATION.command', 'runtime-mac/arm64/node', 'runtime-mac/x64/node'}
top = os.path.basename(ROOT)

with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED, compresslevel=1) as z:
    for dirpath, dirs, files in os.walk(ROOT):
        rel_dir = os.path.relpath(dirpath, ROOT).replace(os.sep, '/')
        dirs[:] = [d for d in dirs if d not in SKIP_ANYWHERE and (d if rel_dir == '.' else f'{rel_dir}/{d}') not in SKIP_PATHS]
        for f in files:
            if f in SKIP_FILES:
                continue
            rel = f if rel_dir == '.' else f'{rel_dir}/{f}'
            info = zipfile.ZipInfo.from_file(os.path.join(dirpath, f), f'{top}/{rel}')
            info.compress_type = zipfile.ZIP_STORED if f.lower().endswith(('.mp4', '.jpg', '.jpeg', '.png', '.webp')) else zipfile.ZIP_DEFLATED
            info.create_system = 3
            info.external_attr = (0o100755 if rel in EXEC else 0o100644) << 16
            with open(os.path.join(dirpath, f), 'rb') as fh:
                z.writestr(info, fh.read())
print('wrote', OUT, os.path.getsize(OUT) // 1024 // 1024, 'MB')
