"""Reproducible ZIPs: Korean root directory, UTF-8 paths, fixed timestamps."""
from pathlib import Path
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
names = {
    'F1': '늘봄초_4학년_체험학습', 'F2': '늘봄중_2학년_체육대회',
    'A': '연수_회의록_에이전트', 'B': '연수_설문_에이전트',
    'C': '연수_학부모안내_에이전트',
    'E1': '연수_초등_단원준비', 'E2': '연수_초등_주간안내',
    'M1': '연수_중등_수업평가', 'M2': '연수_중등_여러반수업',
}
destination = ROOT / 'public/downloads'
destination.mkdir(parents=True, exist_ok=True)
manifest = {}
for key, name in names.items():
    source = ROOT / 'content/folders' / key
    files = sorted(file for file in source.rglob('*') if file.is_file())
    with zipfile.ZipFile(destination / f'{key}.zip', 'w') as archive:
        for file in files:
            relative = file.relative_to(source).as_posix()
            info = zipfile.ZipInfo(f'{name}/{relative}', (2026, 11, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            archive.writestr(info, file.read_bytes())
    manifest[key] = {'name': name, 'files': [file.relative_to(source).as_posix() for file in files]}
(ROOT / 'public/folders.js').write_text('export const folders = ' + json.dumps(manifest, ensure_ascii=False, indent=2) + ';\n')
print('Built ' + ', '.join(f'{key}.zip ({len(info["files"])} files)' for key, info in manifest.items()))
