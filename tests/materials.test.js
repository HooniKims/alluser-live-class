import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {folders} from '../public/folders.js';
import {renderSlide} from '../public/markdown.js';

const root=new URL('../',import.meta.url);
const ids=['A','B','C','E1','E2','M1','M2'];
test('starter ZIPs preserve every input and next-run file without preinstalling the agent',()=>{
  const result=JSON.parse(execFileSync('python3',['-c',`
import json, pathlib, zipfile
root=pathlib.Path(${JSON.stringify(fileURLToPath(root))})
result={}
for key in ${JSON.stringify(ids)}:
    source=root/'content/folders'/key
    with zipfile.ZipFile(root/'public/downloads'/(key+'.zip')) as z:
        assert z.testzip() is None
        files=z.namelist()
        prefix=files[0].split('/')[0]+'/'
        relatives=[name[len(prefix):] for name in files]
        assert len(files)==len(set(files))
        assert 'AGENTS.md' not in relatives
        assert not any(name.startswith('.agents/') or name.startswith('../') for name in relatives)
        assert any(name.startswith('inputs/') for name in relatives)
        assert any(name.startswith('next-') for name in relatives)
        for name in relatives:
            assert z.read(prefix+name)==(source/name).read_bytes()
        result[key]=relatives
print(json.dumps(result))
`],{encoding:'utf8'}));
  for(const id of ids){
    assert.deepEqual(result[id],folders[id].files);
    for(const name of ['START-HERE.md','reference/AGENTS-example.txt','reference/SKILL-example.txt','timing.csv']) assert.ok(result[id].includes(name),`${id}: ${name}`);
    const guide=readFileSync(new URL(`content/folders/${id}/START-HERE.md`,root),'utf8');
    for(const cue of ['AGENTS.md','SKILL.md','새 대화','막혔을 때','가상 자료']) assert.ok(guide.includes(cue),`${id}: ${cue}`);
  }
});
test('track metadata selects only supported tracks, and local memo IDs remain escaped',()=>{
  const elementary=renderSlide('# 초등\n:::practice\nid: E1\ntrack: elementary\ntitle: 초등 담임\nfolders: E1,E2\n:::' ).html;
  assert.ok(elementary.includes('data-track="elementary"'));
  assert.ok(elementary.includes('data-practice-id="E1"'));
  assert.ok(elementary.includes('/downloads/E1.zip'));
  assert.ok(elementary.includes('/downloads/E2.zip'));
  const invalid=renderSlide('# 검사\n:::practice\nid: " onmouseover="bad\ntrack: elementary" onclick="bad\n:::').html;
  assert.ok(invalid.includes('data-track=""'));
  assert.ok(!invalid.includes(' onmouseover="bad'));
});
