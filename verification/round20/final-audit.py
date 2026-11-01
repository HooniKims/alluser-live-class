#!/usr/bin/env python3
"""Read-only final artifact audit. Never imports product code or opens a browser.
Usage: python3 /tmp/round20-final-audit.py verification/round20/iter-2 \
  --typecheck-exit-code 0 --output /tmp/round20-iter2-final-audit.json
The exit-code argument must come from the completed typecheck invocation; its
current log has no completion marker. No raw log, prompt or failure detail is
printed. Source and validation hashes come only from the selected iteration's
pre-full static snapshot; no preparation-time source baseline is embedded.
"""
import argparse, collections, datetime, hashlib, io, json, math, re, subprocess, sys, zipfile
from pathlib import Path
from PIL import Image

SHARED_SURFACES = [[24, 'no-preference', 'no-preference', 'initial', 'host'], [24, 'no-preference', 'no-preference', 'initial', 'student'], [24, 'no-preference', 'no-preference', 'host only open', 'host'], [24, 'no-preference', 'no-preference', 'host only open', 'student'], [24, 'no-preference', 'no-preference', 'student reload while open', 'host'], [24, 'no-preference', 'no-preference', 'student reload while open', 'student'], [24, 'no-preference', 'no-preference', 'same-index follow restores shared view', 'student'], [24, 'no-preference', 'no-preference', 'student local wow', 'student'], [24, 'no-preference', 'no-preference', 'local view after unrelated broadcasts', 'student'], [24, 'no-preference', 'no-preference', 'host revision resets following local view', 'host'], [24, 'no-preference', 'no-preference', 'host revision resets following local view', 'student'], [24, 'no-preference', 'no-preference', 'new host revision overrides following local preview', 'host'], [24, 'no-preference', 'no-preference', 'new host revision overrides following local preview', 'student'], [24, 'no-preference', 'no-preference', 'host back while student detached', 'host'], [24, 'no-preference', 'no-preference', 'host reopen while student detached', 'host'], [24, 'no-preference', 'no-preference', 'same-index follow after new host revision', 'student'], [24, 'no-preference', 'no-preference', 'back with student privately paused', 'host'], [24, 'no-preference', 'no-preference', 'back with student privately paused', 'student'], [24, 'no-preference', 'no-preference', 'reopen with student privately paused', 'host'], [24, 'no-preference', 'no-preference', 'reopen with student privately paused', 'student'], [24, 'no-preference', 'no-preference', 'private pause survives shared revision', 'student'], [24, 'no-preference', 'no-preference', 'host back closes both surfaces', 'host'], [24, 'no-preference', 'no-preference', 'host back closes both surfaces', 'student'], [32, 'no-preference', 'no-preference', 'initial', 'host'], [32, 'no-preference', 'no-preference', 'initial', 'student'], [32, 'no-preference', 'no-preference', 'host only open', 'host'], [32, 'no-preference', 'no-preference', 'host only open', 'student'], [32, 'no-preference', 'no-preference', 'student reload while open', 'host'], [32, 'no-preference', 'no-preference', 'student reload while open', 'student'], [32, 'no-preference', 'no-preference', 'same-index follow restores shared view', 'student'], [32, 'no-preference', 'no-preference', 'student local wow', 'student'], [32, 'no-preference', 'no-preference', 'local view after unrelated broadcasts', 'student'], [32, 'no-preference', 'no-preference', 'host revision resets following local view', 'host'], [32, 'no-preference', 'no-preference', 'host revision resets following local view', 'student'], [32, 'no-preference', 'no-preference', 'new host revision overrides following local preview', 'host'], [32, 'no-preference', 'no-preference', 'new host revision overrides following local preview', 'student'], [32, 'no-preference', 'no-preference', 'host back while student detached', 'host'], [32, 'no-preference', 'no-preference', 'host reopen while student detached', 'host'], [32, 'no-preference', 'no-preference', 'same-index follow after new host revision', 'student'], [32, 'no-preference', 'no-preference', 'back with student privately paused', 'host'], [32, 'no-preference', 'no-preference', 'back with student privately paused', 'student'], [32, 'no-preference', 'no-preference', 'reopen with student privately paused', 'host'], [32, 'no-preference', 'no-preference', 'reopen with student privately paused', 'student'], [32, 'no-preference', 'no-preference', 'private pause survives shared revision', 'student'], [32, 'no-preference', 'no-preference', 'host back closes both surfaces', 'host'], [32, 'no-preference', 'no-preference', 'host back closes both surfaces', 'student'], [24, 'reduce', 'no-preference', 'mixed initial', 'host'], [24, 'reduce', 'no-preference', 'mixed initial', 'student'], [24, 'reduce', 'no-preference', 'mixed host-only open', 'host'], [24, 'reduce', 'no-preference', 'mixed host-only open', 'student'], [24, 'reduce', 'no-preference', 'mixed host back', 'host'], [24, 'reduce', 'no-preference', 'mixed host back', 'student'], [24, 'no-preference', 'reduce', 'mixed initial', 'host'], [24, 'no-preference', 'reduce', 'mixed initial', 'student'], [24, 'no-preference', 'reduce', 'mixed host-only open', 'host'], [24, 'no-preference', 'reduce', 'mixed host-only open', 'student'], [24, 'no-preference', 'reduce', 'mixed host back', 'host'], [24, 'no-preference', 'reduce', 'mixed host back', 'student'], [32, 'reduce', 'no-preference', 'mixed initial', 'host'], [32, 'reduce', 'no-preference', 'mixed initial', 'student'], [32, 'reduce', 'no-preference', 'mixed host-only open', 'host'], [32, 'reduce', 'no-preference', 'mixed host-only open', 'student'], [32, 'reduce', 'no-preference', 'mixed host back', 'host'], [32, 'reduce', 'no-preference', 'mixed host back', 'student'], [32, 'no-preference', 'reduce', 'mixed initial', 'host'], [32, 'no-preference', 'reduce', 'mixed initial', 'student'], [32, 'no-preference', 'reduce', 'mixed host-only open', 'host'], [32, 'no-preference', 'reduce', 'mixed host-only open', 'student'], [32, 'no-preference', 'reduce', 'mixed host back', 'host'], [32, 'no-preference', 'reduce', 'mixed host back', 'student']]
SHARED_MOTION = [[24, 'no-preference', 'no-preference', None, 'host'], [24, 'no-preference', 'no-preference', None, 'student'], [24, 'no-preference', 'no-preference', 'demo follow resumes remote playback', 'student'], [32, 'no-preference', 'no-preference', None, 'host'], [32, 'no-preference', 'no-preference', None, 'student'], [32, 'no-preference', 'no-preference', 'demo follow resumes remote playback', 'student'], [24, 'reduce', 'no-preference', None, 'host'], [24, 'reduce', 'no-preference', None, 'student'], [24, 'no-preference', 'reduce', None, 'host'], [24, 'no-preference', 'reduce', None, 'student'], [32, 'reduce', 'no-preference', None, 'host'], [32, 'reduce', 'no-preference', None, 'student'], [32, 'no-preference', 'reduce', None, 'host'], [32, 'no-preference', 'reduce', None, 'student']]
CONFIGS={(w,h,role,theme) for w,h in [(1366,768),(760,860),(390,844)] for role in ['host','student','presentation'] for theme in ['light','dark']} | {(1920,1080,'presentation',theme) for theme in ['light','dark']}
COUNTS={'layouts':740,'practiceLayouts':1300,'cursors':640,'midpoints':60,'interactions':63,'modalLayouts':4,'shellLayouts':4,'activeLayouts':16,'scrolls':160,'firstScreens':90,'practiceCopies':7,'memeLayouts':480,'wowCaptures':21,'wowLayouts':7,'coverAreas':16,'coverLayouts':36,'coverReducedReplay':16,'coverNormalReplay':4,'sharedDemoViews':70,'sharedDemoMotion':14,'sharedDemoMessages':3}
SUMMARY={'layouts':'layoutCases','practiceLayouts':'practicePanelCases','cursors':'cursorCases','midpoints':'midpointCases','interactions':'interactionCases','modalLayouts':'modalCases','shellLayouts':'shellCases','activeLayouts':'activeStateCases','scrolls':'scrollCases','firstScreens':'firstScreenCases','practiceCopies':'practiceCopyCases','memeLayouts':'memeStateCases','wowCaptures':'wowCaptureCases','wowLayouts':'wowLayoutCases','coverAreas':'coverImageAreaCases','coverLayouts':'coverLayoutCases','coverReducedReplay':'coverReducedReplayCases','coverNormalReplay':'coverNormalReplayCases','sharedDemoViews':'sharedDemoSurfaceCases','sharedDemoMotion':'sharedDemoMotionCases','sharedDemoMessages':'sharedDemoMessageSegments'}
MEMES={6:'compare',12:'autonomy',14:'sort',19:'watch',20:'rules',26:'findings',29:'skill',31:'revision'}
WOW={1:'hero',5:'secretary',9:'anatomy',24:'assembly',32:'reuse',36:'journey',37:'finale'}
PRACTICE={(21,'setup'):3,(25,'A'):3,(25,'B'):3,(27,'revise'):2,(30,'skill'):3,(30,'skill-survey'):3,(33,'E1'):4,(33,'M1'):4}
STATIC_KEYS={'fourteen_copy_prompts_byte_identical','thirty_seven_titles_unchanged','one_hundred_twenty_four_minutes_unchanged','eight_new_meme_images','generated_images_are_webp_under_300kb','backup_branch','main_unchanged'}
REQUIRED_ASSERTIONS={
 'viewport matches required matrix':20,'cursor tip and click ripple':640,'scroll coverage for configuration':20,
 'brief copy sends the complete matching original prompt':7,'required contact sheet covers all 37 slides':2,
 'wow screenshot lies in its real animation phase':21,'wow screenshot text stays inside its frame before and after capture':21,
 'seven wow scenes retain three phase JPEGs each':1,'wow geometry detects faded text outside a scrollable viewport':1,
 'primary participant meme paints forty percent of the whole viewport':32,
 'cover generated image paints at least half the usable slide viewport':16,
 'cover generated image paints at least half the whole required viewport':16,
 'participant UI sends no shared demoView commands':1,'shared view respects each page motion policy':14,
 'class end reaches participant':1,'no browser runtime errors':2,
 'native visibility closed details body is not painted':1,
 'native visibility closed summary remains measured and broken token fails':1,
 'native visibility hidden details content is absent from Range coverage':1,
 'native visibility restored descendant remains measured':1,
 'native visibility display contents text remains measured':1,
 'native visibility offscreen scroll text remains measured':1,
 'native visibility real summary click exposes the same broken filename':1,
 'native visibility offscreen control remains reachable by real scroll':1}

def sha(data): return hashlib.sha256(data).hexdigest()
def finite(value): return isinstance(value,(int,float)) and not isinstance(value,bool) and math.isfinite(value)
def config(r,resize=False):
 w=r.get('width'); w=w-13 if resize and w in {1379,773,403,1933} else w
 return (w,r.get('height'),r.get('role'),r.get('theme'))
def safe_relative(name):
 p=Path(str(name))
 return not p.is_absolute() and '..' not in p.parts and not any(part.startswith('.') or re.search(r'(^|[._-])(secrets?|credentials?|passwords?|token)([._-]|$)',part,re.I) for part in p.parts)
SUPPLEMENT_SOURCES={'verification/round20/normal-supplement.mjs','verification/round20/transcript-open-checks.mjs','verification/round20/active-help-probe.mjs','verification/round20/source-audit.py'}
SETTINGS={'package.json','package-lock.json','tsconfig.json','wrangler.jsonc'}
EXTRA_VALIDATION_SOURCES={'scripts/build-folders.py'}
def source_allowed(name):
 return isinstance(name,str) and (name=='public/.assetsignore' or safe_relative(name)) and (name.startswith(('public/','content/','src/','tests/')) or name in SETTINGS|SUPPLEMENT_SOURCES|EXTRA_VALIDATION_SOURCES)
def timestamp(value):
 try:return datetime.datetime.fromisoformat(value.replace('Z','+00:00'))
 except (TypeError,ValueError,AttributeError):return None
def ordinary_defects(a):
 return sum(len(a.get(field,[])) for field in ['failures','clipped','imageErrors','occluded'])+len(a.get('typography',{}).get('failures',[]))+len(a.get('firstScreen',{}).get('failures',[]))+sum(not x.get('gradient',False) for x in a.get('contrast',[]))
def measured_audit(a):
 return a.get('textNodes',0)>0 and a.get('typography',{}).get('tokensMeasured',0)>0 and ordinary_defects(a)==0
def q80_tables():
 data=io.BytesIO();Image.new('RGB',(16,16)).save(data,format='JPEG',quality=80);data.seek(0)
 with Image.open(data) as im:return im.quantization

def main():
 ap=argparse.ArgumentParser(description=__doc__)
 ap.add_argument('iteration_dir',type=Path);ap.add_argument('--root',type=Path)
 for key in ['manifest','static-audit','supplement','unit-log','typecheck-log']:ap.add_argument('--'+key,type=Path)
 ap.add_argument('--typecheck-exit-code',type=int,help='Exit code witnessed from the completed command; not inferred from an empty diagnostics log.')
 ap.add_argument('--output',type=Path);args=ap.parse_args()
 directory=args.iteration_dir.resolve();root=(args.root or directory.parents[2]).resolve()
 result={'audit':'round20-final','checks':[],'counts':{},'limitations':['JPEG quantization verifies quality 80 encoding, not aesthetic quality.','Only declared UI states and sampled animation frames are covered.','Typecheck completion is an explicit exit-code attestation because the log lacks an exit marker.'],'generated_sha256':{},'evidence_sha256':{},'asset_hash_provenance':'Generated asset hashes are compared only with this iteration static-audit.json. Missing pre-full image hashes fail evidence coverage; live hashes are still reported without inventing a historical baseline.'}
 def check(name,ok,**detail):result['checks'].append({'name':name,'ok':ok is True,**detail})
 def load(path,label):
  try:
   if path.name.startswith('.') or re.search(r'(^|[._-])(secrets?|credentials?|passwords?|token)([._-]|$)',path.name,re.I):raise ValueError('forbidden')
   return json.loads(path.read_text())
  except Exception:check(label+'_readable_json',False);return {}
 m=load(args.manifest or directory/'manifest.json','manifest');s=load(args.static_audit or directory/'static-audit.json','static');u=load(args.supplement or directory/'normal-supplement.json','supplement')
 # The newest orchestration invocation must pass, not merely leave behind
 # readable reports from an older invocation or fail after writing them.
 statuses=sorted(directory.glob('run-*.status.json'))
 execution=load(statuses[-1],'run_status') if statuses else {}
 check('latest_runner_status_exists',bool(statuses))
 check('latest_runner_identifies_selected_reports',execution.get('round')==20 and execution.get('iteration')==m.get('iteration') and execution.get('space')==m.get('space')==u.get('space')==4 and execution.get('full',{}).get('file')==str((args.manifest or directory/'manifest.json').resolve()) and execution.get('supplement',{}).get('file')==str((args.supplement or directory/'normal-supplement.json').resolve()))
 check('latest_runner_completed_both_stages_successfully',execution.get('ok') is True and execution.get('full',{}).get('status')=='passed' and execution.get('full',{}).get('scopeCompleted') is True and execution.get('supplement',{}).get('status')=='passed' and execution.get('supplement',{}).get('reportCurrent') is True)
 execution_times=[timestamp(value) for value in [execution.get('invokedAt'),m.get('started'),m.get('completed'),execution.get('supplement',{}).get('started'),u.get('started'),u.get('completed'),execution.get('completed')]]
 check('latest_runner_timestamps_enclose_current_full_and_supplement',all(value is not None for value in execution_times) and all(a<=b for a,b in zip(execution_times,execution_times[1:])))
 check('latest_runner_reports_match_selected_evidence',all(execution.get(stage,{}).get('manifest')=={'started':report.get('started'),'completed':report.get('completed'),'summary':report.get('summary'),'failures':len(report.get('failures',[]))} for stage,report in [('full',m),('supplement',u)]))
 check('correct_round_and_iteration',m.get('round')==20 and re.fullmatch(r'iter-\d+',directory.name) is not None and m.get('iteration')==int(directory.name.split('-')[-1]))
 check('manifest_completed',isinstance(m.get('completed'),str) and bool(m.get('started')) and bool(m.get('summary')))
 checks=m.get('checks',[]);check('all_assertions_are_true',bool(checks) and all(r.get('ok') is True for r in checks),assertions=len(checks),false_or_missing=sum(r.get('ok') is not True for r in checks))
 check('zero_reported_failures',m.get('failures')==[],failures=len(m.get('failures',[])))
 check('summary_matches_assertion_and_failure_counts',m.get('summary',{}).get('checks')==len(checks) and m.get('summary',{}).get('failures')==0)
 named=collections.Counter(r.get('name') for r in checks)
 for name,count in REQUIRED_ASSERTIONS.items():check('required_assertion_count:'+name,named[name]==count,expected=count,actual=named[name])
 for key,count in COUNTS.items():
  rows=m.get(key,[]);result['counts'][key]=len(rows);check('case_count:'+key,len(rows)==count,expected=count,actual=len(rows));check('summary_count:'+key,m.get('summary',{}).get(SUMMARY[key])==len(rows))
 check('native_visibility_controls_complete',m.get('nativeVisibilityControls',{}).get('checks')==8 and m.get('summary',{}).get('nativeVisibilityControlChecks')==8)
 check('color_controls_complete',m.get('colorControls',{}).get('checks')==6 and len(m.get('colorControls',{}).get('computed',[]))==5 and m.get('summary',{}).get('colorControlChecks')==6 and m.get('summary',{}).get('colorFixtureCases')==5)
 # Compare complete case identities, not just aggregate lengths.
 expected={(c,slide) for c in CONFIGS for slide in range(1,38)}
 actual=[(config(r),r.get('slide')) for r in m.get('layouts',[])]
 check('all_twenty_configs_have_exactly_37_slides',set(actual)==expected and len(actual)==len(set(actual)),configurations=len({x[0] for x in actual}))
 states={(slide,card,view,-1,False) for slide,card in PRACTICE for view in ['지시문','순서·자료','확인','도움']}
 states|={(slide,card,'순서·자료',-1,True) for slide,card in PRACTICE}
 states|={(slide,card,'도움',help_index,False) for (slide,card),n in PRACTICE.items() for help_index in range(n)}
 actual=[(config(r),(r.get('slide'),r.get('card'),r.get('view'),r.get('helpIndex',-1),bool(r.get('expandedFolders',False)))) for r in m.get('practiceLayouts',[])]
 check('all_practice_states_in_all_twenty_configs',set(actual)=={(c,state) for c in CONFIGS for state in states} and len(actual)==len(set(actual)),states_per_config=len(states))
 points={('practice1','folder',8.7),('practice1','folder',11.5),('practice1','send',30.7),('practice3b','folder',9.7),('practice3b','folder',12.5),('practice3b','skill',17.7),('practice3b','skill',20.5),('practice3b','type',32.3)}
 actual=[]
 for r in m.get('cursors',[]):
  try:actual.append((config(r,True),r.get('width') in {1379,773,403,1933},r.get('id'),r.get('stage'),round(float(r.get('position')),3),r.get('speed')))
  except (TypeError,ValueError):pass
 expected={(c,shift,demo,stage,position,speed) for c in CONFIGS for shift in [False,True] for demo,stage,position in points for speed in [1,2]}
 check('cursor_case_identities_complete',set(actual)==expected and len(actual)==len(set(actual)))
 check('all_cursors_visible_aligned_and_pulsing',all(r.get('visible') is True and finite(r.get('outsidePx')) and r['outsidePx']<.6 and finite(r.get('pulseOffset')) and r['pulseOffset']<.1 and finite(r.get('pulse')) and r['pulse']>0 for r in m.get('cursors',[])))
 for key,identity,expected_ids in [
  ('midpoints',lambda r:(r.get('slide'),r.get('id'),r.get('stage')),{(24,'practice1','instruction'),(24,'practice1','log'),(32,'practice3b','log')}),
  ('scrolls',lambda r:(r.get('slide'),r.get('card')),set(PRACTICE)),
  ('memeLayouts',lambda r:(r.get('slide'),r.get('id'),r.get('phase')),{(slide,kind,phase) for slide,kind in MEMES.items() for phase in ['initial','concept','replay']})]:
  values=[(config(r),identity(r)) for r in m.get(key,[])];check('matrix_coverage:'+key,set(values)=={(c,i) for c in CONFIGS for i in expected_ids} and len(values)==len(set(values)))
 concepts=[r for r in m.get('interactions',[]) if r.get('slide') in [9,13,15]];values=[(config(r),r.get('slide')) for r in concepts]
 check('all_concept_interactions_in_twenty_configs',set(values)=={(c,slide) for c in CONFIGS for slide in [9,13,15]} and len(values)==len(set(values)))
 check('first_screen_coverage',collections.Counter(r.get('theme') for r in m.get('firstScreens',[]))=={'light':45,'dark':45} and all(r.get('applies') is True and abs(r.get('scrollTop',999))<=1 and r.get('failures')==[] and (r.get('practice') or r.get('scrollHeight',999)>0 and r['scrollHeight']<=r['clientHeight']+1) for r in m.get('firstScreens',[])))
 check('practice_copy_payloads_exact',all(r.get('exactMatch') is True and r.get('writeCalls')==1 and r.get('copiedSha256')==[r.get('expectedSha256')] for r in m.get('practiceCopies',[])) and {(r.get('slide'),r.get('id'),r.get('promptIndex')) for r in m.get('practiceCopies',[])}=={(21,'setup',0),*((33,id,i) for id in ['E1','M1'] for i in range(3))})
 # Negative-control artifacts intentionally contain defects; do not sweep them
 # as if they were product failures. Only ordinary measured states are checked.
 defects=0;gradient_cases=0
 for key in ['layouts','practiceLayouts','midpoints','interactions','modalLayouts','shellLayouts','activeLayouts','memeLayouts','wowLayouts','coverLayouts']:
  for r in m.get(key,[]):
   if 'textNodes' not in r:continue
   defects+=sum(len(r.get(field,[])) for field in ['failures','clipped','imageErrors','occluded'])
   defects+=len(r.get('typography',{}).get('failures',[]))+len(r.get('firstScreen',{}).get('failures',[]))
   defects+=sum(not item.get('gradient',False) for item in r.get('contrast',[]));gradient_cases+=sum(bool(item.get('gradient')) for item in r.get('contrast',[]))
 for r in m.get('cursors',[]):
  a=r.get('textAudit',{});defects+=sum(len(a.get(field,[])) for field in ['failures','clipped','imageErrors','occluded'])+len(a.get('typography',{}).get('failures',[]))+sum(not x.get('gradient',False) for x in a.get('contrast',[]))
 check('no_defects_in_measured_product_states',defects==0,defects=defects,gradient_cases_left_for_visual_review=gradient_cases)
 check('intentional_scrolls_are_reachable',all(item.get('reachable') is True for row in m.get('scrolls',[]) for item in row.get('scrolls',[])))
 cover_configs={(1366,768,'student',t) for t in ['light','dark']}|{(1920,1080,'presentation',t) for t in ['light','dark']}
 for key in ['coverAreas','coverReducedReplay']:
  values=[(config(r),r.get('slide')) for r in m.get(key,[])];check('cover_coverage:'+key,set(values)=={(c,slide) for c in cover_configs for slide in [1,2,16,22]} and len(values)==len(set(values)))
 check('whole_viewport_cover_area',all(finite(r.get('viewportAreaFraction')) and r['viewportAreaFraction']>=.5 and r.get('areaFraction',0)>=.5 for r in m.get('coverAreas',[])))
 primary=[r for r in m.get('memeLayouts',[]) if r.get('role')=='student' and r.get('width')==1366 and r.get('height')==768 and r.get('phase') in ['initial','replay']]
 check('whole_viewport_primary_meme_area',len(primary)==32 and all(r.get('state',{}).get('viewportAreaFraction',0)>=.4 and r['state'].get('areaFraction',0)>=.4 for r in primary))
 check('cover_module_checks_complete',m.get('coverSummary',{}).get('checksAdded')==121)
 check('shared_module_checks_complete',m.get('sharedDemoSummary',{}).get('checksAdded')==171)
 student_labels={r.get('page') for r in m.get('sharedDemoViews',[]) if r.get('page')!='p1'}
 def shared_key(r,motion=False):
  role=r.get('role') or ('host' if r.get('page')=='p1' else 'student')
  return [r.get('slide'),r.get('hostMotion'),r.get('studentMotion'),r.get('phase'),role]
 for key,expected_shared,motion in [('sharedDemoViews',SHARED_SURFACES,False),('sharedDemoMotion',SHARED_MOTION,True)]:
  check('shared_scenario_identities:'+key,collections.Counter(map(tuple,(shared_key(r,motion) for r in m.get(key,[]))))==collections.Counter(map(tuple,expected_shared)))
 check('shared_student_sends_no_demoView',len(student_labels)==1 and all(x.get('type')!='demoView' for part in m.get('sharedDemoMessages',[]) for x in part.get('outgoing',[])) and all(part.get('received',0)>0 for part in m.get('sharedDemoMessages',[])))
 # Supplemental runs are separate evidence, with an exact identity matrix.
 # A successful base run cannot compensate for a failed or partial supplement.
 result['supplement_counts']={key:len(u.get(key,[])) for key in ['normalLayouts','normalPracticeLayouts','keyboardMemes','transcripts','downloads','mobileCaptionDiagnostics']}
 check('supplement_identifies_selected_completed_full_run',u.get('round')==20 and u.get('iteration')==m.get('iteration') and u.get('space')==m.get('space') and u.get('fullManifest',{}).get('started')==m.get('started') and u.get('fullManifest',{}).get('completed')==m.get('completed') and u.get('fullManifest',{}).get('failures')==len(m.get('failures',[])))
 full_end,supp_start,supp_end=timestamp(m.get('completed')),timestamp(u.get('started')),timestamp(u.get('completed'))
 check('supplement_completed_after_full_run',all(x is not None for x in [full_end,supp_start,supp_end]) and full_end<=supp_start<=supp_end and bool(u.get('summary')))
 supplemental_checks=u.get('checks',[])
 check('all_supplement_assertions_true',bool(supplemental_checks) and all(row.get('ok') is True for row in supplemental_checks),assertions=len(supplemental_checks),false_or_missing=sum(row.get('ok') is not True for row in supplemental_checks))
 check('zero_supplement_failures',u.get('failures')==[] and u.get('summary',{}).get('failures')==0 and u.get('summary',{}).get('checks')==len(supplemental_checks),failures=len(u.get('failures',[])))
 supplemental_counts={'normalLayouts':(74,'normalFinalCases'),'normalPracticeLayouts':(16,'normalPracticeCases'),'keyboardMemes':(32,'keyboardCases'),'transcripts':(40,'transcriptCases'),'downloads':(7,'downloadCases'),'mobileCaptionDiagnostics':(4,'mobileCaptionCases')}
 for key,(expected_count,summary_key) in supplemental_counts.items():
  actual_count=len(u.get(key,[]));check('supplement_case_count:'+key,actual_count==expected_count and u.get('summary',{}).get(summary_key)==actual_count,expected=expected_count,actual=actual_count)
 normal_configs={(1366,768,'student',theme) for theme in ['light','dark']}
 actual=[(config(row),row.get('slide')) for row in u.get('normalLayouts',[])]
 check('supplement_normal_final_covers_all_slides_in_both_themes',set(actual)=={(c,slide) for c in normal_configs for slide in range(1,38)} and len(actual)==len(set(actual)))
 actual=[(config(row),row.get('slide'),row.get('card')) for row in u.get('normalPracticeLayouts',[])]
 check('supplement_normal_practice_covers_all_eight_cards_in_both_themes',set(actual)=={(c,slide,card) for c in normal_configs for slide,card in PRACTICE} and len(actual)==len(set(actual)) and all(row.get('panelIndex')==0 and row.get('phase')=='normal-practice-instruction' for row in u.get('normalPracticeLayouts',[])))
 normals=u.get('normalLayouts',[])+u.get('normalPracticeLayouts',[])
 check('supplement_normal_final_uses_actual_motion_viewport_and_finished_frames',bool(normals) and all(row.get('motion')=='no-preference' and row.get('state',{}).get('motion')=='no-preference' and row.get('state',{}).get('actualViewport')=={'width':1366,'height':768} and row.get('state',{}).get('theme')==row.get('theme') and row.get('final',{}).get('frames',0)>0 and row.get('final',{}).get('finiteAnimations')==0 and all(scene.get('playing')!='playing' for scene in row.get('state',{}).get('sceneStates',[])) for row in normals))
 check('supplement_all_normal_layout_typography_and_first_screen_audits_pass',bool(normals) and all(measured_audit(row) and row.get('firstScreen',{}).get('applies') is True for row in normals))
 keyboards=u.get('keyboardMemes',[])
 keyboard_ids=[(config(row),row.get('motion'),row.get('slide'),row.get('id')) for row in keyboards]
 check('supplement_keyboard_covers_eight_memes_both_themes_and_motion_policies',set(keyboard_ids)=={(c,motion,slide,id) for c in normal_configs for motion in ['no-preference','reduce'] for slide,id in MEMES.items()} and len(keyboard_ids)==len(set(keyboard_ids)))
 keyboard_ok=True;keyboard_inspects=[];trusted_clicks=0
 for row in keyboards:
  actions=row.get('actions',[]);inspects=row.get('inspects',[]);keyboard_inspects.extend(inspects)
  keyboard_ok &= row.get('completed') is True and row.get('focusPath',{}).get('found') is True and len(actions)==2 and [a.get('key') for a in actions]==['Enter','Space'] and [a.get('action') for a in actions]==['reveal','replay'] and {a.get('phase') for a in inspects}=={'initial','concept','replay'} and len(inspects)==3 and row.get('probeCleanup',{}).get('removed') is True
  for index,action in enumerate(actions):
   clicks=[event for event in action.get('events',[]) if event.get('type')=='click'];downs=[event for event in action.get('events',[]) if event.get('type')=='keydown'];trusted_clicks+=sum(event.get('trusted') is True and event.get('detail')==0 for event in clicks)
   keyboard_ok &= len(clicks)==1 and clicks[0].get('trusted') is True and clicks[0].get('detail')==0 and clicks[0].get('action')==action.get('action') and len(downs)==1 and downs[0].get('trusted') is True and downs[0].get('action')==action.get('action') and downs[0].get('repeat') is False and downs[0].get('key') in (['Enter'] if index==0 else [' ','Space','Spacebar']) and action.get('before',{}).get('focused') is True and action.get('before',{}).get('documentFocused') is True and action.get('before',{}).get('ready') is True and action.get('after',{}).get('focused') is True and action.get('after',{}).get('documentFocused') is True and action.get('after',{}).get('ready') is True
 check('supplement_keyboard_uses_exactly_64_trusted_keys_and_clicks_with_focus',keyboard_ok and trusted_clicks==64,observed_trusted_keyboard_clicks=trusted_clicks)
 check('supplement_keyboard_all_96_rendered_states_pass',len(keyboard_inspects)==96 and all(measured_audit(row) for row in keyboard_inspects))
 transcripts=u.get('transcripts',[]);transcript_ids=[(config(row),row.get('slide'),row.get('id')) for row in transcripts]
 check('supplement_transcripts_cover_both_demos_in_all_twenty_configs',set(transcript_ids)=={(c,slide,id) for c in CONFIGS for slide,id in [(24,'practice1'),(32,'practice3b')]} and len(transcript_ids)==len(set(transcript_ids)))
 transcript_ok=True;content_blocks=0
 for row in transcripts:
  opened=row.get('open',{});expected=opened.get('expected',{});actual=opened.get('actual',{});content=actual.get('items',[])+actual.get('prompts',[]);coverage=row.get('contentTypography',[]);content_blocks+=len(coverage)
  transcript_ok &= opened.get('open') is True and opened.get('summaryVisible') is True and [x.get('text') for x in actual.get('items',[])]==expected.get('shots') and [x.get('text') for x in actual.get('prompts',[])]==[expected.get('prompt')] and expected.get('id')==row.get('id') and len(content)==len(coverage) and all(x.get('nativeVisible') is True and x.get('textNodes',0)>0 and x.get('rangeFragments',0)>0 for x in content) and all(x.get('tokensMeasured',0)>0 and x.get('textNodes',0)>0 and x.get('failures')==[] for x in coverage)
  transcript_ok &= ordinary_defects(row.get('layout',{}))==0 and row.get('layout',{}).get('textNodes',0)>0 and row.get('typography',{}).get('failures')==[] and row.get('typography',{}).get('tokensMeasured',0)>0 and all(x.get('reachable') is True for x in row.get('scrolls',[])) and row.get('reachability',{}).get('fragments',0)>0 and len(row.get('reachability',{}).get('records',[]))==row.get('reachability',{}).get('fragments') and row.get('reachability',{}).get('failures')==[] and all(x.get('reachable') is True for x in row.get('reachability',{}).get('records',[]))
  for key in ['closedBefore','closedAfter']:
   closed=row.get(key,{});bodies=closed.get('actual',{}).get('items',[])+closed.get('actual',{}).get('prompts',[])
   transcript_ok &= closed.get('open') is False and closed.get('summaryVisible') is True and len(bodies)==len(content) and all(x.get('nativeVisible') is False for x in bodies)
  wheel=row.get('wheel',{});transcript_ok &= finite(wheel.get('max')) and (wheel.get('after',0)>1 if wheel.get('max',0)>2 else wheel.get('needed') is False)
 check('supplement_300_transcript_blocks_are_actually_expanded_measured_and_reachable',transcript_ok and content_blocks==300 and u.get('transcriptSummary',{}).get('mode')=='full' and u.get('transcriptSummary',{}).get('contentBlocks')==300,content_blocks=content_blocks)
 # These evidence fields become mandatory only in fresh iteration 4+ runs.
 # Earlier reports are not retrofilled or reclassified by the added gates.
 directory_iteration=int(directory.name.split('-')[-1]) if re.fullmatch(r'iter-\d+',directory.name) else 0
 result['iteration4_evidence_scope']={'applies':directory_iteration>=4,'minimum_iteration':4}
 if directory_iteration>=4:
  authored_outputs={}
  try:
   for block in re.findall(r'^:::demo\n(.*?)^:::\s*$',(root/'content/lecture.md').read_text(),re.M|re.S):
    ids=re.findall(r'^id:\s*(.+?)\s*$',block,re.M);outputs=re.findall(r'^outputs:\s*(.+?)\s*$',block,re.M)
    if len(ids)==len(outputs)==1:authored_outputs[ids[0]]=[name.strip() for name in outputs[0].split('|')]
  except (OSError,ValueError):pass
  check('iteration4_authored_result_names_are_available',set(authored_outputs)=={'practice1','practice3b'} and all(len(names)==3 for names in authored_outputs.values()))
  result_rows=[row for row in transcripts if isinstance(row.get('resultFilenames'),dict)]
  result_ids=[(config(row),row.get('slide'),row.get('id')) for row in result_rows]
  check('iteration4_result_filename_states_cover_all_twenty_configs',len(result_rows)==40 and len(result_ids)==len(set(result_ids)) and set(result_ids)=={(c,slide,id) for c in CONFIGS for slide,id in [(24,'practice1'),(32,'practice3b')]})
  card_count=0;fragment_count=0;cards_ok=True
  for row in result_rows:
   evidence=row['resultFilenames'];cards=evidence.get('cards',[]);expected=authored_outputs.get(row.get('id'),[])
   cards_ok &= evidence.get('missing') is False and evidence.get('final') is True and evidence.get('id')==row.get('id') and evidence.get('tolerancePx')==1.5 and evidence.get('failures')==[] and evidence.get('expected')==expected and len(expected)==len(cards)==3
   for index,card in enumerate(cards):
    card_count+=1;fragments=card.get('fragments',[]);fragment_count+=len(fragments);content=card.get('content',{});border=card.get('border',{})
    geometry=all(finite(box.get(side)) for box in [content,border] for side in ['left','right'])
    geometry=geometry and border['left']<=content['left']<content['right']<=border['right']
    cards_ok &= index<len(expected) and card.get('index')==index and card.get('expected')==card.get('actual')==(expected[index] if index<len(expected) else None) and card.get('nativeVisible') is True and card.get('geometryReady') is True and finite(card.get('textNodes')) and card['textNodes']>0 and finite(card.get('scaleX')) and card['scaleX']>0 and geometry and bool(fragments)
    maxima={'content':0,'border':0}
    for fragment in fragments:
     numeric=all(finite(fragment.get(key)) for key in ['left','right','top','bottom','contentOutsideLeftPx','contentOutsideRightPx','borderOutsideLeftPx','borderOutsideRightPx'])
     if not numeric or not geometry:cards_ok=False;continue
     cards_ok &= fragment['right']>fragment['left'] and fragment['bottom']>fragment['top']
     for label,box in [('content',content),('border',border)]:
      actual=[max(0,box['left']-fragment['left']),max(0,fragment['right']-box['right'])]
      recorded=[fragment[label+'OutsideLeftPx'],fragment[label+'OutsideRightPx']]
      # Both recorded measurements and independent coordinate differences must
      # satisfy 1.5px. The .02 comparison only accounts for stored 2-decimal rounding.
      cards_ok &= all(0<=value<=1.5 for value in actual+recorded) and all(abs(a-b)<=.02 for a,b in zip(actual,recorded))
      maxima[label]=max(maxima[label],*recorded)
    for label,field in [('content','maxContentOutsidePx'),('border','maxBorderOutsidePx')]:
     cards_ok &= finite(card.get(field)) and 0<=card[field]<=1.5 and abs(card[field]-maxima[label])<=.02
  check('iteration4_all_120_result_filenames_match_source_and_fit_own_cards',cards_ok and card_count==120 and fragment_count>=120,cards=card_count,fragments=fragment_count)
  check('iteration4_result_containment_assertions_were_executed',sum(row.get('name')=='reduced final result filenames remain inside their own cards' and row.get('ok') is True for row in supplemental_checks)==40)
  actions=m.get('memeActions',[]);action_ids=[(config(row),row.get('slide'),row.get('id'),row.get('action')) for row in actions]
  check('iteration4_all_320_meme_action_identities_are_unique',len(actions)==320 and len(action_ids)==len(set(action_ids)) and set(action_ids)=={(c,slide,id,action) for c in CONFIGS for slide,id in MEMES.items() for action in ['reveal','replay']})
  action_ok=True
  for row in actions:
   ready=row.get('ready',{});button=ready.get('button',{});port=ready.get('port',{});hits=ready.get('hits',[])
   bounds=all(finite(box.get(side)) for box in [button,port] for side in ['left','right','top','bottom'])
   bounds=bounds and port['left']<=button['left']<button['right']<=port['right'] and port['top']<=button['top']<button['bottom']<=port['bottom']
   action_ok &= row.get('nativeClicks')==1 and not row.get('error') and ready.get('missing') is False and ready.get('id')==row.get('id') and ready.get('action')==row.get('action') and ready.get('ready') is True and ready.get('inside') is True and ready.get('visible') is True and ready.get('disabled') is False and finite(ready.get('opacity')) and ready['opacity']>=.99 and bounds and len(hits)==5 and all(hit.get('clear') is True for hit in hits) and bool(row.get('samples')) and row['samples'][-1]==ready
  check('iteration4_each_meme_action_has_one_native_click_after_five_clear_hits',bool(actions) and action_ok)
  caption_rows=[row for row in m.get('memeLayouts',[]) if row.get('phase') in ['initial','replay']]+u.get('mobileCaptionDiagnostics',[])
  occluded=0
  for row in caption_rows:
   state=row.get('state',{});cue=state.get('scrollCue',{});overlap=cue.get('captionOverlap')
   clear=state.get('captionVisible') is True and state.get('captionWithinScrollport') is True and state.get('captionUnoccluded') is True and state.get('captionFullyVisible') is True and isinstance(cue.get('visible'),bool)
   if overlap is not None:clear &= finite(overlap.get('width')) and finite(overlap.get('height')) and (overlap['width']<=1 or overlap['height']<=1)
   elif cue.get('visible') is True:clear=False
   occluded+=not clear
  check('iteration4_all_first_screen_meme_captions_have_zero_occlusion',len(caption_rows)==324 and occluded==0,states=len(caption_rows),occluded_or_unmeasured=occluded)
  result['iteration4_evidence_scope'].update(result_states=len(result_rows),result_cards=card_count,result_fragments=fragment_count,meme_actions=len(actions),caption_states=len(caption_rows),occluded_or_unmeasured=occluded)
 mobiles=u.get('mobileCaptionDiagnostics',[]);mobile_ids=[(row.get('slide'),row.get('id')) for row in mobiles]
 check('supplement_mobile_initial_captions_all_four_scenes',set(mobile_ids)=={(6,'compare'),(12,'autonomy'),(19,'watch'),(29,'skill')} and len(mobile_ids)==len(set(mobile_ids)) and all(config(row)==(390,844,'host','light') and row.get('motion')=='reduce' and row.get('phase')=='initial' and row.get('actual',{}).get('width')==390 and row.get('actual',{}).get('height')==844 and row.get('actual',{}).get('theme')=='light' and row.get('actual',{}).get('motion')=='reduce' and row.get('actual',{}).get('presenting') is False and abs(row.get('actual',{}).get('scrollTop',999))<=1 and row.get('state',{}).get('missing') is False and row.get('state',{}).get('state')=='meme' and row.get('state',{}).get('captionVisible') is True and row.get('state',{}).get('captionFullyVisible') is True for row in mobiles))
 downloads=u.get('downloads',[]);download_ids=[row.get('id') for row in downloads];zip_ok=True
 for row in downloads:
  id=row.get('id');allowed_id=id in {'A','B','C','E1','E2','M1','M2'}
  if not allowed_id:zip_ok=False;continue
  try:
   path=root/'public/downloads'/f'{id}.zip';payload=path.read_bytes()
   with zipfile.ZipFile(io.BytesIO(payload)) as archive:crc=archive.testzip();names=archive.namelist()
   zip_ok &= row.get('httpOk') is True and row.get('exactLocalBytes') is True and row.get('crcOk') is True and row.get('badEntry') is None and row.get('sha256')==row.get('localSha256')==sha(payload) and row.get('bytes')==row.get('localBytes')==len(payload) and len(payload)>0 and crc is None and row.get('files')==len(names)>0 and row.get('names')==names
  except Exception:zip_ok=False
 check('supplement_all_seven_HTTP_ZIPs_match_actual_bytes_and_CRC',set(download_ids)=={'A','B','C','E1','E2','M1','M2'} and len(download_ids)==len(set(download_ids)) and zip_ok)
 registrations=u.get('instrumentation',{}).get('registered',[]);cleanups=u.get('instrumentation',{}).get('cleanup',[])
 check('supplement_removes_its_temporary_instrumentation',len(registrations)==len(cleanups)==2 and all(row.get('registrationRemoved') is True and row.get('currentDocumentRemoved') is True for row in cleanups))
 # Finished artifacts: exact contact sheets, 21 genuine phase JPEGs and only
 # explicitly named problem images. Temporary contact sources are forbidden.
 contacts=m.get('contacts',[]);expected_contacts={'contact-participant-1366x768.jpg':('student',1366,768),'contact-presentation-1920x1080.jpg':('presentation',1920,1080)}
 check('two_complete_contact_sheets',len(contacts)==2 and {c.get('file') for c in contacts}==set(expected_contacts) and all(c.get('slides')==37 and c.get('theme')=='light' and (c.get('role'),c.get('width'),c.get('height'))==expected_contacts.get(c.get('file')) for c in contacts))
 phase_keys=[(r.get('slide'),r.get('id'),r.get('phase')) for r in m.get('wowCaptures',[])];expected_phases={(slide,id,phase) for slide,id in WOW.items() for phase in ['start','mid','end']}
 check('all_twenty_one_wow_phases',set(phase_keys)==expected_phases and len(phase_keys)==len(set(phase_keys)))
 phase_ok=True
 for r in m.get('wowCaptures',[]):
  limits={'start':(0,.18),'mid':(.35,.65),'end':(.99,1)}.get(r.get('phase'));before=r.get('before',{});after=r.get('after',{})
  phase_ok &= bool(limits and r.get('matches') is True and r.get('geometryOk') is True and finite(before.get('progress')) and finite(after.get('progress')) and limits[0]<=before['progress']<=after['progress']<=limits[1] and all(sample.get('visible') is True and sample.get('state')==('final' if r.get('phase')=='end' else 'playing') and sample.get('geometry',{}).get('failures')==[] and sample.get('geometry',{}).get('textNodes',0)>0 for sample in [before,after]))
 check('wow_progress_and_both_geometry_observations_pass',phase_ok)
 allowed=set(expected_contacts);wow_files={};image_metadata=[];tables=q80_tables()
 for r in m.get('wowCaptures',[]):
  expected=f"wow-{r.get('slide',0):02d}-{r.get('id')}-{r.get('phase')}.jpg"
  check('wow_file_name_matches_phase',r.get('file')==expected);allowed.add(expected);wow_files[expected]=r.get('slide')
 images=[p for p in directory.rglob('*') if p.is_file() and p.suffix.lower() in {'.jpg','.jpeg','.webp','.png','.gif','.avif'}]
 problems=[p for p in images if p.name.startswith('problem-')]
 declared_problems={row.get('file') for row in m.get('screens',[]) if row.get('kind')=='problem'}
 safe_problems={name for name in declared_problems if isinstance(name,str) and safe_relative(name) and Path(name).name.startswith('problem-')}
 check('problem_images_have_manifest_provenance',declared_problems==safe_problems and safe_problems=={str(p.relative_to(directory)) for p in problems})
 allowed.update(safe_problems)
 check('problem_image_budget',len(problems)<=18,problem_images=len(problems))
 supplemental_problem_files={str(p.relative_to(directory)) for p in images if p.name.startswith(('supplement-problem-','supplement-mobile-caption-'))}
 declared_supplemental={row.get('file') for row in u.get('screens',[]) if row.get('kind')=='problem'}
 safe_supplemental={name for name in declared_supplemental if isinstance(name,str) and safe_relative(name) and Path(name).name.startswith(('supplement-problem-','supplement-mobile-caption-'))}
 check('supplement_problem_images_have_report_provenance',declared_supplemental==safe_supplemental and safe_supplemental==supplemental_problem_files)
 check('supplement_problem_image_budget',len(supplemental_problem_files)<=24,problem_images=len(supplemental_problem_files))
 allowed.update(safe_supplemental)
 # Optional manual review can retain only named, hash-verified source-probe
 # problem images. It never edits or substitutes either automated report.
 manual_path=directory/'manual-review.json';manual_files=set()
 if manual_path.exists() or manual_path.is_symlink():
  review_file_ok=manual_path.is_file() and not manual_path.is_symlink();check('manual_review_is_an_owned_regular_artifact',review_file_ok)
  review=load(manual_path,'manual_review') if review_file_ok else {};finding_rows=review.get('failures');retained=review.get('retainedProblems');probe_ref=review.get('probeManifest',{})
  header_ok=review.get('version')==1 and review.get('round')==20 and review.get('iteration')==m.get('iteration') and review.get('reviewedBy')=='Codex' and isinstance(finding_rows,list) and isinstance(retained,list)
  check('manual_review_has_explicit_reviewer_and_iteration',header_ok)
  def evidence_path(name):
   if not isinstance(name,str) or not safe_relative(name):return None
   path=directory/name
   try:
    resolved=path.resolve().relative_to(directory)
    if path.is_symlink() or not safe_relative(str(resolved)) or not path.is_file():return None
   except (OSError,ValueError):return None
   return path
  probe_name=probe_ref.get('file');probe_path=evidence_path(probe_name);probe={}
  probe_ok=isinstance(probe_name,str) and probe_name=='result-visual/result-card-manifest.json' and probe_path is not None and isinstance(probe_ref.get('sha256'),str) and bool(re.fullmatch(r'[0-9a-f]{64}',probe_ref['sha256']))
  if probe_ok:
   probe_ok=sha(probe_path.read_bytes())==probe_ref['sha256']
   if probe_ok:probe=load(probe_path,'manual_source_probe')
  probe_ok=probe_ok and probe.get('space')==m.get('space')
  check('manual_source_probe_manifest_matches_declared_SHA',probe_ok)
  times=[timestamp(u.get('completed')),timestamp(probe.get('started')),timestamp(probe.get('completed')),timestamp(review.get('reviewedAt'))]
  timing_ok=all(t is not None and t.tzinfo is not None for t in times) and times[0]<=times[1]<=times[2]<=times[3]
  check('manual_review_follows_the_completed_supplement_and_probe',timing_ok)
  probe_checks=probe.get('checks',[])
  check('manual_source_probe_automated_failures_are_not_hidden',bool(probe_checks) and all(row.get('ok') is True for row in probe_checks) and probe.get('failures')==[] and probe.get('summary',{}).get('checks')==len(probe_checks) and probe.get('summary',{}).get('failures')==0)
  probe_images={str(Path(probe_name).parent/row['file']) for row in probe.get('screens',[]) if isinstance(row.get('file'),str) and safe_relative(row['file'])} if isinstance(probe_name,str) else set()
  image_ok=isinstance(retained,list);names=[]
  for item in retained if isinstance(retained,list) else []:
   if not isinstance(item,dict):image_ok=False;continue
   name=item.get('file');path=evidence_path(name);digest=item.get('sha256')
   valid=isinstance(name,str) and name in probe_images and Path(name).parent==Path('result-visual') and Path(name).suffix.lower()=='.jpg' and path is not None and isinstance(digest,str) and bool(re.fullmatch(r'[0-9a-f]{64}',digest))
   if valid:valid=sha(path.read_bytes())==digest
   image_ok &= valid
   if isinstance(name,str):names.append(name)
  image_ok &= len(names)==len(set(names));manual_files=set(names)
  check('manual_problem_paths_and_review_time_SHA_match',image_ok,images=len(manual_files))
  finding_ok=isinstance(finding_rows,list);finding_ids=[];referenced=set()
  for finding in finding_rows if isinstance(finding_rows,list) else []:
   if not isinstance(finding,dict):finding_ok=False;continue
   identifier=finding.get('id');evidence=finding.get('evidence');summary=finding.get('summary')
   valid=isinstance(identifier,str) and bool(re.fullmatch(r'[a-z0-9_-]{1,64}',identifier)) and isinstance(summary,str) and bool(summary.strip()) and isinstance(evidence,list) and bool(evidence) and all(isinstance(name,str) and name in manual_files for name in evidence)
   finding_ok &= valid
   if isinstance(identifier,str):finding_ids.append(identifier)
   if isinstance(evidence,list):referenced.update(name for name in evidence if isinstance(name,str))
  finding_ok &= len(finding_ids)==len(set(finding_ids)) and referenced==manual_files and review.get('decision')==('fail' if finding_rows else 'pass')
  check('every_retained_manual_problem_has_an_explicit_failure',finding_ok,findings=len(finding_rows) if isinstance(finding_rows,list) else None)
  # Manual files consume the existing 18-image full/problem budget. The
  # supplementary budget, contact sheets and wow retention stay unchanged.
  check('manual_evidence_stays_within_existing_problem_image_budget',len(problems)+len(manual_files)<=18,automated=len(problems),manual=len(manual_files))
  if header_ok and probe_ok and timing_ok and image_ok and finding_ok:allowed.update(manual_files)
  check('zero_manual_review_failures',isinstance(finding_rows,list) and finding_rows==[],failures=len(finding_rows) if isinstance(finding_rows,list) else None)
  result['manual_review']={'file':'manual-review.json','sha256':sha(manual_path.read_bytes()) if review_file_ok else None,'reviewedBy':review.get('reviewedBy') if review.get('reviewedBy')=='Codex' else None,'probe_manifest_sha256':probe_ref.get('sha256') if probe_ok else None,'image_hash_provenance':'Source probe lists capture paths; image SHA values attest to review-time files, not an independent capture-time baseline.','retained_problem_images':len(manual_files),'failures':len(finding_rows) if isinstance(finding_rows,list) else None}
 actual_images={str(p.relative_to(directory)) for p in images};check('current_image_files_exactly_match_retention_contract',actual_images==allowed,images=len(images),unexpected=len(actual_images-allowed),missing=len(allowed-actual_images))
 check('no_contact_source_images_remain',not any(p.name.startswith('contact-source-') for p in directory.rglob('*')))
 image_ok=True
 for name in sorted(allowed):
  path=directory/name
  try:
   if not safe_relative(name):raise ValueError('unsafe artifact name')
   with Image.open(path) as im:
    im.load();valid=im.format=='JPEG' and im.quantization==tables and im.width>0 and im.height>0
    if name in expected_contacts:valid &= im.size==(1920,1952)
    elif name in wow_files:valid &= im.size==(1366,768)
    image_ok &= valid;image_metadata.append({'file':name,'format':im.format,'width':im.width,'height':im.height,'quality80':im.quantization==tables,'bytes':path.stat().st_size});result['evidence_sha256'][name]=sha(path.read_bytes())
  except Exception:image_ok=False
 check('retained_images_decode_at_required_dimensions_and_jpeg_quality80',image_ok,verified_images=len(image_metadata));result['images']=image_metadata
 check('wow_start_middle_end_are_distinct_real_images',all(len({result['evidence_sha256'].get(f'wow-{slide:02d}-{id}-{phase}.jpg') for phase in ['start','mid','end']})==3 for slide,id in WOW.items()))
 # Per-iteration pre-full source snapshots. Never use an auditor build-time
 # baseline to stand in for evidence captured before this selected run.
 check('all_required_static_checks_true',set(s.get('checks',{}))>=STATIC_KEYS and all(value is True for value in s.get('checks',{}).values()))
 capture,started=timestamp(s.get('capturedAt')),timestamp(m.get('started'))
 check('static_snapshot_identifies_this_iteration',s.get('round')==20 and s.get('scope')=='iter' and s.get('iteration')==m.get('iteration'))
 check('static_hash_capture_precedes_full_run',capture is not None and started is not None and capture<=started)
 declared=s.get('product_sha256',{});validation=s.get('validation_sha256',{})
 generated={str(p.relative_to(root)) for p in (root/'public/assets/gen').rglob('*') if p.is_file()}
 current_source={p.relative_to(root).as_posix()
  for directory in ('public','content','src') for p in (root/directory).rglob('*')
  if p.is_file() and (p.relative_to(root).as_posix()=='public/.assetsignore'
   or not any(part.startswith('.') for part in p.relative_to(root).parts))}
 behavior={str(p.relative_to(root)) for p in (root/'tests/ego').glob('*.mjs')}|{str(p.relative_to(root)) for p in (root/'tests').glob('*.test.js')}|{'tests/ego/contact.py'}|SETTINGS|SUPPLEMENT_SOURCES|EXTRA_VALIDATION_SOURCES
 check('static_product_hash_inventory_complete',set(declared)==current_source,files=len(declared),expected_files=len(current_source))
 check('static_validation_hash_inventory_complete',set(validation)==behavior,files=len(validation),expected_files=len(behavior))
 for label,recorded in [('product',declared),('validation',validation)]:
  mismatches=[]
  for name,digest in recorded.items():
   if not source_allowed(name) or not isinstance(digest,str) or not re.fullmatch(r'[0-9a-f]{64}',digest) or not (root/name).is_file() or (root/name).is_symlink() or sha((root/name).read_bytes())!=digest:mismatches.append(name if source_allowed(name) else '[rejected path]')
  check('recorded_'+label+'_hashes_match_current_files',bool(recorded) and not mismatches,files=len(recorded),mismatches=mismatches)
 check('all_generated_files_including_images_are_in_iteration_snapshot',generated=={name for name in declared if name.startswith('public/assets/gen/')},files=len(generated))
 check('supplement_product_snapshots_match_iteration_static_hashes',bool(declared) and u.get('product_sha256')==declared and u.get('product_sha256_after')==declared)
 assets=[];asset_ok=True
 for name in sorted(generated):
  if not source_allowed(name):asset_ok=False;continue
  path=root/name;result['generated_sha256'][name]=sha(path.read_bytes())
  if path.suffix.lower() not in {'.webp','.png','.jpg','.jpeg','.avif','.gif','.svg'}:continue
  try:
   with Image.open(path) as im:im.load();assets.append({'file':name,'bytes':path.stat().st_size,'format':im.format,'size':list(im.size)});asset_ok &= im.format=='WEBP' and path.stat().st_size<300000
  except Exception:asset_ok=False
 check('current_generated_images_match_static_metadata',asset_ok and assets==s.get('assets'),images=len(assets))
 check('eight_generated_meme_images_present',len([a for a in assets if Path(a['file']).name.startswith('meme-')])==8)
 try:
  current=(root/'content/lecture.md').read_text();baseline=subprocess.check_output(['git','show','2860c84:content/lecture.md'],cwd=root,text=True,stderr=subprocess.DEVNULL)
  prompts=lambda text:re.findall(r'^```prompt\n(.*?)\n```',text,re.M|re.S)
  before,after=prompts(baseline),prompts(current);prompt_digest=sha('\n\0\n'.join(after).encode())
  check('fourteen_prompt_payloads_preserved_exactly',len(after)==14 and before==after and prompt_digest==s.get('prompt_sha256'),prompts=len(after),sha256=prompt_digest)
 except Exception:check('fourteen_prompt_payloads_preserved_exactly',False)
 try:branch=subprocess.check_output(['git','branch','--show-current'],cwd=root,text=True,stderr=subprocess.DEVNULL).strip();check('still_on_backup_branch',branch=='backup')
 except Exception:check('still_on_backup_branch',False)
 try:
  current_main=subprocess.check_output(['git','rev-parse','refs/remotes/origin/main'],cwd=root,text=True,stderr=subprocess.DEVNULL).strip()
  check('cached_main_ref_matches_static_remote_record',current_main==s.get('main'),source='refs/remotes/origin/main; no network fetch performed')
 except Exception:check('cached_main_ref_matches_static_remote_record',False)
 # Parse logs without echoing lines. Failed/cancelled/skipped tests and missing
 # completion totals cannot masquerade as a complete unit run.
 try:
  text=(args.unit_log or directory/'unit.log').read_text();text=re.sub(r'\x1b\[[0-9;]*m','',text)
  totals={key:int(value) for key,value in re.findall(r'^\s*(?:ℹ|#)?\s*(tests|pass|fail|cancelled|skipped|todo)\s+(\d+)\s*$',text,re.M)}
  check('unit_log_has_complete_sixteen_test_success',totals=={'tests':16,'pass':16,'fail':0,'cancelled':0,'skipped':0,'todo':0} and bool(re.search(r'duration_ms\s+\d',text)),totals=totals)
 except Exception:check('unit_log_has_complete_sixteen_test_success',False)
 try:
  text=(args.typecheck_log or directory/'typecheck.log').read_text();diagnostics=bool(re.search(r'\berror\s+TS\d+|\bTS\d+:|npm\s+(?:ERR!|error)|Command failed|ELIFECYCLE|SyntaxError|Error:',text,re.I))
  check('typecheck_log_invokes_tsc_without_diagnostics',bool(re.search(r'\btsc\s+--noEmit\b',text)) and not diagnostics)
 except Exception:check('typecheck_log_invokes_tsc_without_diagnostics',False)
 check('typecheck_success_exit_code_attested',args.typecheck_exit_code==0,exit_code=args.typecheck_exit_code)
 result['ok']=all(item['ok'] for item in result['checks']);result['audit_summary']={'checks':len(result['checks']),'passed':sum(item['ok'] for item in result['checks']),'failed':sum(not item['ok'] for item in result['checks'])}
 encoded=json.dumps(result,ensure_ascii=False,indent=2)+'\n'
 if args.output:args.output.write_text(encoded)
 print(encoded,end='');return 0 if result['ok'] else 1

if __name__=='__main__':
 try:raise SystemExit(main())
 except Exception as exc:
  # Do not expose arbitrary parser errors, log excerpts, credentials or URLs.
  print(json.dumps({'ok':False,'fatal':'auditor could not complete','error_type':type(exc).__name__}));raise SystemExit(2)
