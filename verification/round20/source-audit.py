import hashlib, json, re, subprocess, sys
from pathlib import Path
from datetime import datetime, timezone
from PIL import Image

root = Path(__file__).resolve().parents[2]
iteration_match = re.fullmatch(r'(iter|preflight)-([1-9][0-9]*)', sys.argv[1])
if not iteration_match: raise SystemExit('Expected an iter-N or preflight-N audit directory')
scope, iteration = iteration_match.group(1), int(iteration_match.group(2))
target = root / 'verification/round20' / sys.argv[1]
baseline = (root / 'content/round22-contract.json').read_text()
contract = json.loads(baseline)
original = json.loads((root / 'verification/round22/baseline.json').read_text())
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
        'verification/round20/final-audit.py','verification/round22/style-audit.py','verification/round22/baseline.json','tests/fixtures/transport-lecture.md',
        'package.json', 'package-lock.json', 'tsconfig.json', 'wrangler.jsonc',
        'verification/round20/source-audit.py',
        'verification/round20/normal-supplement.mjs',
        'verification/round20/transcript-open-checks.mjs',
        'verification/round20/active-help-probe.mjs',
    )
})
main = subprocess.check_output(['git', 'ls-remote', 'origin', 'refs/heads/main'], cwd=root, text=True).split()[0]
checks = {
    'approved_prompts_exact': after == [contract['prompts'][k] for k in ['promise','work','fix','skill','reuse','promise','E1','promise','M1','B','C','E2','M2']],
    'twenty_five_authored_titles': titles(current) == [s['title'] for s in contract['slides']] and len(titles(current)) == 25,
    'one_hundred_twenty_four_contiguous_minutes': sum(int(x[2]) for x in timings(current)) == 124 and all(int(b)-int(a)==int(n) for a,b,n in timings(current)) and all(timings(current)[i][1]==timings(current)[i+1][0] for i in range(24)),
    'every_slide_answers_why_or_how': len(re.findall(r'^now: (?:왜|어떻게) · ',current,re.M)) == 25,
    'demo_within_five_first_practice_at_ten': '02–05, 3분' in current and '10–18, 8분' in current,
    'immutable_teacher_briefs': all(sha((root / p).read_bytes()) == digest for p,digest in original['briefs'].items()),
    'exact_glossary_from_task': all(m in (root / 'content/script.md').read_text() for _,_,m in contract['glossary']) and len(contract['glossary'])==11,
    'no_disparaging_or_retired_metaphors': not re.search(r'초보|코딩을 전혀 모르는|처음 쓰는 사람도 알 수 있게|신입|직원|약속 메모|업무 매뉴얼|\.agents/skills|YAML|메타데이터|분모|행 번호|줄 번호', current + (root / 'content/script.md').read_text()),
    'generated_images_are_webp_under_300kb': all(x['format'] == 'WEBP' and x['bytes'] < 300000 for x in assets),
    'backup_branch': subprocess.check_output(['git', 'branch', '--show-current'], cwd=root, text=True).strip() == 'backup',
    'main_unchanged': main == original['main'],
}
if (root / 'NEXT-TASK-22.md').exists():
    task = (root / 'NEXT-TASK-22.md').read_text()
    checks['approved_contract_matches_request'] = all(p in task for k,p in contract['prompts'].items() if k not in ['B','C','E2','M2']) and all(m in task for _,_,m in contract['glossary'])

report = {'round': 22, 'scope': scope, 'iteration': iteration, 'checks': checks, 'prompt_sha256': sha('\n\0\n'.join(after).encode()), 'main': main, 'assets': assets, 'product_sha256': {str(p.relative_to(root)): file_sha(p) for p in source_files}, 'validation_sha256': {str(p.relative_to(root)): file_sha(p) for p in validation_files}}
# Timestamp the completed snapshot, not the beginning of hash collection.
report['capturedAt'] = datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00', 'Z')
target.mkdir(parents=True, exist_ok=True)
(target / 'static-audit.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(checks, ensure_ascii=False))
if not all(checks.values()): raise SystemExit(1)
