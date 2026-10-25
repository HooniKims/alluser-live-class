"""Reproducible ZIPs: Korean root directory, UTF-8 names, fixed timestamps."""
from pathlib import Path
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
names = {'F1': '늘봄초_4학년_체험학습', 'F2': '늘봄중_2학년_체육대회'}
destination = ROOT / 'public/downloads'
destination.mkdir(parents=True, exist_ok=True)
manifest = {}
for key, name in names.items():
    files = sorted((ROOT / 'content/folders' / key).iterdir())
    with zipfile.ZipFile(destination / f'{key}.zip', 'w') as archive:
        for file in files:
            info = zipfile.ZipInfo(f'{name}/{file.name}', (2026, 10, 24, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            archive.writestr(info, file.read_bytes())
    manifest[key] = {'name': name, 'files': [file.name for file in files]}
(ROOT / 'public/folders.js').write_text('export const folders = ' + json.dumps(manifest, ensure_ascii=False, indent=2) + ';\n')
print('Built F1.zip (6 files), F2.zip (3 files), folders.js')
