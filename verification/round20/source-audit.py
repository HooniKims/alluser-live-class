import hashlib, json, re, subprocess, sys
from pathlib import Path
from datetime import datetime, timezone
from PIL import Image

root = Path(__file__).resolve().parents[2]
iteration_match = re.fullmatch(r'(iter|preflight)-([1-9][0-9]*)', sys.argv[1])
if not iteration_match: raise SystemExit('Expected an iter-N or preflight-N audit directory')
scope, iteration = iteration_match.group(1), int(iteration_match.group(2))
target = root / 'verification/round20' / sys.argv[1]
baseline = subprocess.check_output(['git', 'show', '2860c84:content/lecture.md'], cwd=root, text=True)
current = (root / 'content/lecture.md').read_text()
prompts = lambda text: re.findall(r'^```prompt\n(.*?)\n```', text, re.M | re.S)
titles = lambda text: re.findall(r'^# (.+)$', text, re.M)
timings = lambda text: re.findall(r'^([0-9]+)[–-]([0-9]+), ([0-9]+)분$', text, re.M)
before, after = prompts(baseline), prompts(current)
sha = lambda data: hashlib.sha256(data).hexdigest()
# Hash explicit product/validation inputs only; never recurse into environment
# files, output directories, credentials or browser state.
def file_sha(path):
    relative = path.relative_to(root)
    resolved = path.resolve().relative_to(root)
    asset_config = relative.as_posix() == 'public/.assetsignore' and resolved == relative
    if path.is_symlink() or any((part.startswith('.') and not asset_config) or re.search(r'(^|[._-])(secrets?|credentials?|passwords?|token)([._-]|$)', part, re.I) for parts in (relative.parts, resolved.parts) for part in parts):
        raise ValueError('Unsafe audit input path')
    return sha(path.read_bytes())

generated_images = sorted(path for path in (root / 'public/assets/gen').rglob('*') if path.is_file() and path.suffix.lower() == '.webp')
generated_files = set(generated_images) | {root / 'public/assets/gen/PROMPTS.md'}
assets = []
for path in generated_images:
    with Image.open(path) as img:
        assets.append({'file': str(path.relative_to(root)), 'bytes': path.stat().st_size, 'format': img.format, 'size': list(img.size)})
source_files = sorted(
    path for directory in ('public', 'content', 'src') for path in (root / directory).rglob('*')
    if path.is_file() and (
        path.relative_to(root).as_posix() == 'public/.assetsignore'
        or not any(part.startswith('.') for part in path.relative_to(root).parts)
    )
)
validation_files = sorted(set((root / 'tests').glob('*.test.js')) | set((root / 'tests/ego').glob('*.mjs')) | {
    root / name for name in (
        'tests/ego/contact.py', 'scripts/build-folders.py',
        'package.json', 'package-lock.json', 'tsconfig.json', 'wrangler.jsonc',
        'verification/round20/source-audit.py',
        'verification/round20/normal-supplement.mjs',
        'verification/round20/transcript-open-checks.mjs',
        'verification/round20/active-help-probe.mjs',
    )
})
main = subprocess.check_output(['git', 'ls-remote', 'origin', 'refs/heads/main'], cwd=root, text=True).split()[0]
checks = {
    'fourteen_copy_prompts_byte_identical': len(after) == 14 and before == after,
    'thirty_seven_titles_unchanged': len(titles(current)) == 37 and titles(current) == titles(baseline),
    'one_hundred_twenty_four_minutes_unchanged': timings(current) == timings(baseline) and sum(int(x[2]) for x in timings(current)) == 124,
    'eight_new_meme_images': len([x for x in assets if '/meme-' in x['file']]) == 8,
    'generated_images_are_webp_under_300kb': all(x['format'] == 'WEBP' and x['bytes'] < 300000 for x in assets),
    'backup_branch': subprocess.check_output(['git', 'branch', '--show-current'], cwd=root, text=True).strip() == 'backup',
    'main_unchanged': main == '4c43672908c0658ae5f9ea44a34f3bab1596afe8',
}
report = {'round': 20, 'scope': scope, 'iteration': iteration, 'checks': checks, 'prompt_sha256': sha('\n\0\n'.join(after).encode()), 'main': main, 'assets': assets, 'product_sha256': {str(p.relative_to(root)): file_sha(p) for p in source_files}, 'validation_sha256': {str(p.relative_to(root)): file_sha(p) for p in validation_files}}
# Timestamp the completed snapshot, not the beginning of hash collection.
report['capturedAt'] = datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00', 'Z')
target.mkdir(parents=True, exist_ok=True)
(target / 'static-audit.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(checks, ensure_ascii=False))
if not all(checks.values()): raise SystemExit(1)
