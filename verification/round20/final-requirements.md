# 22차 적용 기준

현재 기준은 `NEXT-TASK-22.md`와 [22차 검사 범위](../../tests/ego/README.md)예요. 25장·124분, 실습12카드, 단일 시연3장, 짤7·13·15장, 표지1장을 검사해요. 아래 20차 기록은 당시의 결과이며 현재 판정에 사용하지 않아요. 95점 두 번 반복은 이번 요청에서 제외됐어요. Codex는 변경 장 검사와 자체 채점 한 번을 수행하고 전체 검사·최종 판정은 Claude가 해요.

새 장별 요구와 증거는 [REPORT](../../REPORT.md), [DESIGN-REVIEW](../../DESIGN-REVIEW.md)에 기록해요. 확정 문구·숫자·시간표는 단위 테스트와 소스 감사로, 실제 화면은 동일 SHA의 변경 장 캡처로 대조해요. 전체 검사기를 준비한 사실을 전체 통과로 적지 않아요.

---

# 20차 최종 요구사항 판정 — Codex 자체 기준 완료

4차96점·5차96점으로 두 번 연속95점 이상을 기록했다. **새검증·채점과4·5차실제backup커밋·원격push를모두확인해Codex자체완료기준을충족했다.**48개모두명시된검토범위에서PASS다.Claude의최종독립판정과수업전실기확인은별도로남는다.

[원 요구사항](requirements.md), [4차 검토](iter-4/review.md), [5차 검토](iter-5/review.md)를 함께 읽는다. 아래 F/N/S/O/FA는 각각5차 [전체](iter-5/manifest.json)·[보충](iter-5/normal-supplement.json)·[사전SHA](iter-5/static-audit.json)·[단일실행](iter-5/run-2026-10-31T21-23-01.845Z.status.json)·[최종감사](iter-5/final-audit.json)다. U/TC/L은5차단위/typecheck/UI로그이고 D/R/A는DESIGN-REVIEW/REPORT/contrast-audit다.

5차는새전체4,330/0·보충1,321/0·새프로브19/0·수동0·최종감사186/186이다. [점수·소스영수증](iter-5/score-and-source-receipt.json)에159/34변경0·감사기별도SHA·96점/연속2를기록했다. [4차제출영수증](iter-5/previous-backup-receipt.json)은4차만증명하며5차제출로간주하지않는다.

PASS는요구에명시된범위다.C07/C08은미확인표시유지에대한판정이며교육과정·실계정검증완료가아니다.C09시간표는초보교사실제124분리허설을뜻하지않는다.그라데이션정적계산·샘플프레임·선언된UI상태의한계와학교PC/프로젝터미확인은유지한다.

| ID | 5차 근거와 판정 범위 | 판정 |
|---|---|---|
| V01 | `matrix.mjs`, `suite.mjs`, `normal-supplement.mjs` — F `checks[name="viewport matches required matrix"]`, `layouts`의 20구성×37장=740 고유 키. 1366×768·760×860·390×844의 3역할×2테마 및1920×1080 발표2테마. F 기본 전수의 reduce는 실행 소스에서 확인하고, N `normalLayouts/normalPracticeLayouts[].state.actualViewport/motion/theme`로 정상 최종을 보완. O는 동일 호출 연결. | PASS |
| V02 | `first-screen.mjs`, `round20.css`, 보충 `waitFinal` — F `firstScreens[student1366×768,practice=false]`의 실패0·scrollTop0·scrollHeight<=clientHeight+1 및 두 테마 전체 설명 장. N `normalLayouts`74행의 동일 firstScreen·actual motion=no-preference·최종 sceneStates를 함께 확인. F 밈 concept의 firstScreen과 N 키보드 concept도 연결. final 상태를 강제로 seek한 결과가 아님을 소스·frames/deadlineEvidence로 확인. | PASS |
| V03 | practice 렌더·setupPractice, `first-screen.mjs` — F `firstScreens`와 `practiceLayouts[view=지시문]`, N `normalPracticeLayouts`16행(8카드×2테마)의 instructionRects/goal/copyButtons[].reachable/bounds/failures. 21/33은 목표·번호 목록 전체, 25/27/30은 원문 첫 줄+복사 버튼 계약이다. 전체 원문 무스크롤을 보장한다고 확대하지 않음. | PASS |
| V04 | `flowText`, host-note/folderCard/output-chips/demo 출력, `typography.mjs`, `native-visibility-controls.mjs` — F 모든 layout계열 typography.failures0/tokensMeasured>0, nativeVisibilityControls.checks=8 및 음성대조. N 정상90행·키보드96상태·대본40상태의 typography와 contentTypography300개를 포함. 닫힌 details는 native 미표시로 제외하지만 연 뒤 원문 전체와 offscreen scroll 텍스트는 측정. display:contents·visibility 복원 자식 대조도 유지. | PASS |
| V05 | 18/32/36장 본문, demo/flowText, wow reuse/journey — F 18/32/36장·32시연 상세 캡처와 typography, N 대본32장 및 출력 영역에 `questions.md`, `change-log.md`, 36장 `AGENTS.md`의 완전한 토큰 확인. 새18장 원본에서 “Work도 가능”과 “오늘은 Codex”가 의미 단위로 온전히 읽힘을 직접 확인. 파일 단위 nowrap과 경로 슬래시 분리의 모바일 가로 넘침도 함께 확인. | PASS |
| V06 | `round20.css` light/dark 변수·slide-kind, `wow20.css` — F `contacts` 2개 파일 및 밝음/어두움 상세 화면; A 전경·배경 수치; D에 개념/실습/우와/짤 각각의 색 역할 관찰. 자동 대비 통과가 시각적 차별화 판정을 대신하지 않음. | PASS |
| V07 | `round20.css` 제목·marker, `wow20-markup.js` hero/chapter — F `layouts[].title`, `typography`, `coverLayouts`, `memeLayouts[].state.captionStyles`와 접촉 시트; A 표지 marker 두 테마. 제목 크기·굵기·주요 단어 위계는 D에서 실제 캡처를 읽고 기록. | PASS |
| V08 | `wow20-markup.js` reuse/journey, `wow20.css` 큰 발표 화면 확대 — F `wowCaptures[slide∈32,36]`의 시작/중간/끝 파일과 `wowLayouts`; participant·presentation 접촉 시트 32/36; 숫자가 중심으로 읽히는지 수동 관찰. | PASS |
| V09 | `round20.css` studio/chapter 이미지 열 비율; `covers.mjs:measureCoverPaint` — F `coverAreas[slide∈1,2,16,22]`: `loaded`, `visible`, `opacity`, `painted/onScreen/visibleArea/usableArea/areaFraction>=.5`, clips/transform 지원 여부. 강화한 전체 viewport 기준은 `viewportAreaFraction>=.5` 별도 표기. 캡처에서 피사체·내용 면적도 수동 확인. | PASS |
| V10 | `wow20-markup.js:words`, `scenes.js` hero/chapter timeline; `covers.mjs` — F `coverNormalReplay`의 `reset`, `moving`, `stagger`, `ended/final` 및 관련 `checks`; `coverReducedReplay` before/after 완전한 단어·정지 상태; `coverLayouts` 제목 읽힘. 4개 표지 각각의 재생 근거. | PASS |
| W01 | `scenes.js` wowKinds·timeline, `wow20-markup.js`; `visual-scenes.mjs` wow 목록 — F `wowCaptures`의 7장(1/5/9/24/32/36/37)×3phase, 고유 파일 21개, `wowCaptureDiagnostics`, `wowLayouts`; D에 각 장 처음 3초의 실제 관찰과 해당 파일 경로. 이름·파일 수만으로 충족 선언하지 않음. | PASS |
| W02 | `scenes.js` 시간축·요소 관계, `wow20-markup.js` 장면 의미 — F `wowCaptures` before/after `progress/state/geometry`와 실제 21이미지; D에서 무엇이 먼저 보이고 무엇으로 변해 어떤 원리를 설명하는지 장별 기록. `wow screenshot lies in its real animation phase` 등의 자동 성공은 순서 증거이며 교육적 의미 평가는 수동. | PASS |
| W03 | `lecture.md` 24/32/36, `script.md/html`, `demo.js`, wow assembly/reuse/journey — 24 폴더+AGENTS+검토 뒤 스킬, 32 30−12→24−9 및 새 자료/동일 절차, 36 여섯 단계 원문 대조. F `sharedDemoViews`, `sharedDemoMotion`, `demoHandoffs`와 실제 시연 구분 문구 캡처; 정확한 앱 재현·실행 속도라는 오해가 없는지 수동 확인. | PASS |
| M01 | `wow20-markup.js` memes, `visual-scenes.mjs` 목록 — F `memeLayouts[phase=initial]`의 고유 slide/id 8개: 6 compare,12 autonomy,14 sort,19 watch,20 rules,26 findings,29 skill,31 revision. asset/HTML caption/개념 대응표 및 각 첫 화면 실제 캡처를 D에 연결. | PASS |
| M02 | `.meme-stage/art/copy`, `measureMemePaint` — F `memeLayouts[].state`: 실제 painted/visibleArea/usableArea/areaFraction, primary1366student viewportAreaFraction≥.4, visibleFraction≥.98, captionStyles≥24px/700. captionFullyVisible는 이제 captionWithinScrollport와 captionUnoccluded의 결합이며 scrollCue.bounds/captionOverlap/overlapArea도 확인한다. initial/replay 측정은 scrollTop/Left0. HTML 캡션·피사체 효과는 수동 확인. | PASS |
| M03 | memes 캡션·부제, `public/assets/gen/meme-*.webp` — D의 8개 캡처별 표정·행동·학교 상황 관찰, 개념 연결과 비하/조롱 여부. 자동 레이아웃·image count로 유머 효과를 판정하지 않음. | PASS |
| M04 | `clickMemeAction/measureMemeAction`, meme event·native buttons, 보충 keyboard helper — F `memeActions`320행(20구성×8밈×reveal/replay)의 samples/wheels/ready/nativeClicks=1, 5점hits.clear, 실제scrollport 안 ready. 필요한 이동은 native mouse wheel이며 force/DOM click/키보드fallback 없음. F `transitionBeforeReset`에서 실제 전환 면이 보인 뒤 `firstScreenReset`으로 원점 복귀하고 initial/concept/replay를 재측정. N keyboardMemes32동선·64 trusted 키/클릭·96상태·focusPath/이후포커스/cleanup으로 키보드와 normal/reduce를 검증. | PASS |
| M05 | 생성 원본 8개, `PROMPTS.md` — D에 원본 직접 검토한 글자/로고/기존 캐릭터·인물 모방 여부와 스타일 관찰. alt·prompt의 no text 선언만으로 대체하지 않음. | PASS |
| M06 | `public/assets/gen/PROMPTS.md`, `source-audit.py` — S `checks.eight_new_meme_images`, `checks.generated_images_are_webp_under_300kb`, `assets[].file/bytes/format/size`; 각 생성 도구·prompt·용도 기록 대조. 300000bytes 미만 조건은 source 구현의 엄격한 값으로 표시. | PASS |
| P01 | `lecture.md` setup/E1/M1의 goal/brief, `markdown.js` practice-summary — F `firstScreens[slide=21/33]`: `goal.text/lines=1`, `instructionRects`, `copyButtons`, `failures`; `practiceLayouts` 각 트랙; 1366·390 실제 첫 화면 캡처. 현재 소스의 brief 개수를 직접 확인하며 초기 요구사항 문서의 E/M 5개 기록을 현재값으로 오해하지 않음. | PASS |
| P02 | practice 세부 조건·원문 prep 이동, `transcript-open-checks.mjs` — F practiceLayouts의 순서·자료/expandedFolders/help·scroll 접근, N `transcripts`40행의 open.expected/actual 정확 대조와 contentTypography300개·reachability 전체 fragment. 대본 summary는 실제 center scroll→native click이며 openToggle/closeToggle/transcriptToggles가 실제 가림·scroll 근거를 남긴다. 원문 의미 보존은 별도 내용 대조. | PASS |
| P03 | `practice-copy.mjs`; `markdown.js` data-prompt-index, `app.js` copy handler — F `practiceCopies`: setup 1 + E1 3 + M1 3의 `promptIndex/indexes/sourceCount/buttonCount`, `exactMatch`, `expectedSha256/copiedSha256`, `writeCalls=1`, 각 길이; `practiceCopyRestoration`. S `fourteen_copy_prompts_byte_identical` 및 prompt SHA. 검사 원리는 실제 버튼 handler가 호출한 writeText payload 포착이며 OS clipboard 저장 자체를 검사한 것은 아님. | PASS |
| P04 | `lecture.md` 21/30/33, `script.md/html`, `content/folders/*/START-HERE.md` — 목표·brief·promptLabels·세 복사문·발표 원고를 나란히 대조: 초안→결과 검토→스킬 작성→파일 검토→새 대화 재사용. F P03이 연결 오류를 잡지만 교육적 순서·동시 실행 금지 의미는 수동 문장 검토로 판정. | PASS |
| C01 | `lecture.md`, `script.md/html`, `content/folders/*`, `content/samples/*`, `folders.js` — S 14 prompt 보존+37제목/124분, F P03 실복사 payload, U materials/markdown 검사. 폴더→AGENTS→업무→검토→수정 기준 스킬→새 입력 순서·경로·출력명은 수동 대조표 필요. | PASS |
| C02 | A/B/E1/M1 카드·START-HERE·next 입력, `fixtures/EXPECTED.md` — 각 카드 입력/출력/검토/스킬/새 자료 단계와 ZIP의 실제 입력 수치. F `practiceLayouts`에서 대체 카드·트랙 접근; 새 입력 prompt에 15부/80분/2문항 등 정답 선주입이 없는지 수동 검사. | PASS |
| C03 | 7개 starter ZIP·원본자료·materials.test.js·보충 HTTP download — U 로컬7 ZIP CRC/원본 bytes/필수자료·미설치 구조 검사, F 실제 A UI anchor download, N `downloads`7행의 httpOk/bytes/localBytes/sha256/localSha256/exactLocalBytes/crcOk/names 및 FA의 실제 로컬 ZIP 재검사. 이제 모든 실제 HTTP 전달본의 정확바이트·CRC 근거가 수집 대상이다. UI 링크·C 선택 접근은 별도 카드/원문 대조. | PASS |
| C04 | `app.js` track/sessionStorage·worksheet, `suite.mjs` track privacy 검사 — F `checks`의 matching card and ZIP, track switching preserves private memo, reload restores selected track and memo, no private network payload; `practiceLayouts` 각 트랙. 실제 네트워크 감시 범위와 테스트용 가상값을 명시; 개인 메모 원문을 보고서에 노출하지 않음. | PASS |
| C05 | 실습 help·START-HERE·active help/timer, 보충 원문 토글 — F practiceLayouts help 상태·activeLayouts16 및 실제 help reason 송신/해결·timer 동기화. N 대본40상태의 닫기/열기/일반스크롤 접근. 한도·정책·미완료를 성공으로 표현하지 않는지는 원고·본문 수동 검토. 별도 preflight 도움말 프로브를 formal 근거로 대체하지 않음. | PASS |
| C06 | `content/ROUND19-SOURCES.md`, `content/round19-source-checks.json`, `research/codex-agent/sources/official-checks.json` — 주장별 공식 근거·조회시점·본문 해당 문장 연결; 새 factual claim 유무 diff. F는 앱 UI 동작만 증명하므로 기능/요금/메뉴 정확성을 대체하지 않음. 시연의 설명 모형 표시를 캡처와 원고에서 확인. | PASS |
| C07 | E1/M1 본문·ZIP 안내·원고의 교육과정 미확인, NCIC/교과서 확인 — 현재 출력·checks·원고에 ‘교육과정 정합성 미확인 초안’이 남아 있고 제공되지 않은 성취기준을 지어내지 않도록 안내하는지 수동 대조. curriculum 검증 완료 주장 금지. | PASS |
| C08 | 공식 source note·실습 도움말·R 남은 확인 — R의 실제 계정 리허설 미실시 기록과 본문 ‘수업 전 확인’: 계정 한도/관리정책/쓰기/AGENTS/비Git skill 자동 발견·새 대화 호출. 경로를 읽게 한 실행과 자동 발견을 분리. 웹 full suite 결과로 실제 Codex 실행 통과를 추론하지 않음. | PASS |
| C09 | `lecture.md` notes, `script.md/html`, `source-audit.py`, `markdown.test.js` — S `thirty_seven_titles_unchanged`, `one_hundred_twenty_four_minutes_unchanged`, U 37/124; 21=8·30=10·33=16 및 설치/로그인15–20 사전 안내를 수동 대조. 새 클릭·모션 시간을 원고 안에 포함했는지 흐름 검토. | PASS |
| C10 | ZIP timing 자료, 본문/원고의 설명 모형·과장 비유 문구 — 실제 기록표 유지와 밈의 1초/전권/학급수 등의 비유·가상조건 표시; D 각 캡처 의미 관찰. F demo 속도측정은 애니메이션 재생률이므로 실제 업무 절감률로 보고하지 않음. | PASS |
| T01 | 전체 matrix·audit·interaction·공통 보충 모듈 — F 740 기본/1300 실습패널/480 밈/7wow 최종/36표지 및 중간·모달·shell·active 배열의 정확한 구성 키와 실패0. N 정상74+실습16+키보드32동선(96상태)+대본40+모바일4의 layout/typo/scroll. 단순 행 수만으로 판정하지 않고 actual viewport/role/theme/phase를 확인. 별도 상태별 제한 행렬을 전체20구성으로 확대하지 않음. | PASS |
| T02 | audit 색/opacity 합성·color/native controls, A, cue-aware 밈 측정 — F/N 전 상태 contrast·disabled·활성 도움/타이머·읽는 중간 상태와 colorControls. gradient:true는 자동 defect 합계 제외이므로 A의 실제 전경/합성 배경/현재 해시 근거 필요. cue-aware captionUnoccluded는 캡션 겹침을 측정하지만 scroll-cue 모든 글자 픽셀의 대비를 입증하지 않음. 입장 fade transient 제외 한계 유지. | PASS |
| T03 | `demo.js` cursor 위치·SVG, `audit.mjs:cursorAudit`, measurement-controls — F `cursors[]`의 role/theme/size/id/speed/point/target/outsidePx/pulseOffset/visible/pulse와 `checks[name="cursor tip and click ripple"]`; 음성대조. 실제 커서 tip <.6px 밖 및 ripple offset <.1px 기준, replay·1×/2×·리사이즈 행렬을 명시. | PASS |
| T04 | scenes/demo/intro·cover·shared-view·보충 정상최종/keyboard — F 정상1×/2×·pause·이전/다음·replay/reduce·sharedDemoViews70/Motion14/Messages3, coverNormalReplay4 및 reduced16. N 정상 waitFinal은 선언 intro18초→26초/15초→23초 상한을 기록하고 seek 없이 자연완료를 기다림. N 키보드32 normal/reduce. wow↔demo 실제 shared surface를 확인하며 opener는 center scroll 뒤 native click. | PASS |
| T05 | 앱/서버 lifecycle·active states·run orchestration·supplement cleanup — F 수업생성/입장/이동/체크인/재연결/help/timer/종료, N 새 가상 수업 lifecycle·own room code 확인 후1366복구 native종료. O full.scopeCompleted 및 supplement.reportCurrent. N instrumentation.registered/cleanup 각2개와 registrationRemoved/currentDocumentRemoved도 확인. 각 검증 러너는 TaskSpace를 종료하지 않았으며, 모든 검토 뒤 root가 한 번 종료했다. | PASS |
| T06 | package test:ui, `tests/ego/run.mjs`, source-audit/final-audit — 한 명령 `npm run test:ui -- --space 4 --iter N`이 새 entry/status를 만들고 full→supplement 순차 await. O 최신 호출 ok/full.status/scopeCompleted/supplement.status/reportCurrent와 시간·보고서 요약 일치, U 16tests pass·TC tsc 무진단과 실제 종료코드0, FA 모든checks 확인. 스킬 완독·비밀번호 미노출은 수행 이력 별도. | PASS |
| T07 | package.json/package-lock, 설정·tests·README·ignore — 추적 파일 검색과 의존성 tree의 Playwright 잔재 없음 결과를 별도 파일/명령 로그로 연결. F에 전용 필드 없음. 전역 캐시 재설치 안 했다는 수행 기록 확인. | PASS |
| G01 | [5차 제출 영수증](iter-5/backup-receipt.json):commit=remoteBackup=9bd521a8aa340114add6bccb839fb3e1c6c95a20,main4c유지·제출전trackedclean·제품/검증변경0.4차215706c707ac41a2555977e36ac78cd758443b15의조상관계와이전제출도확인. | PASS |
| G02 | F/N image provenance·JPEG80·contact cleanup·FA retention — F contact2+wow21+선언한problem, N screens[kind=problem]와 실제 파일목록 일치. FA JPEG80 quantization/치수/디코딩/21phase 고유파일/임시contact-source 제거 확인. preflight/probe사진과 실패attempt는 다른 폴더에 보존하며 정식회차 증거로 이름만 바꾸지 않음. | PASS |
| G03 | REPORT최상단5차96·연속2·제출확인·Codex자체기준완료,37/124·7wow·8meme·점수이력·미확인·5차새근거연결 | PASS |
| G04 | 작업 로그·agent 수행기록·diff — 금지 윤문7스킬/패티나 미사용, 현재 변경이 화면·가독성·원문 보존 범위인지 검토. F에 전용 필드 없음. 새 문장/사실 변경은 C06과 P04에서 대조. | PASS |
| E01 | suite contact 생성 — F `contacts`: participant1366×768 및 presentation1920×1080의 각각 `slides=37`, `file/group/role/width/height/theme`; 실제 2접촉 시트 열람. | PASS |
| E02 | visual-scenes wow capture — F `wowCaptures` 7장×3phase의 파일·viewport/role/theme·before/after progress와 phase checks. 21개가 실제로 서로 다른 시작/중간/끝 화면인지 직접 확인. | PASS |
| E03 | DESIGN5차표/본문의새contact2·32/36끝·37세프레임정확경로와실제감점.삭제된결과사진은visual-review/retention JSON으로연결 | PASS |
| E04 | 80→80→80→96→96,두번연속95이상.4·5차각각새전체/보충/실사진/수동/최종감사·자체채점과실제backup commit/push완료.4차215706c→5차9bd521a의영수증·원격ref·조상관계확인. | PASS |

새 결과40상태·120카드·240Range조각의내용/테두리초과는모두0이고원문40상태300블록을별도로확인했다.5차시각검토는보충완료뒤새프로브8장을각각열어파일명·배지온전을확인했다.사진은정리했고 [시각검토](iter-5/result-visual/visual-review.json)·[retention](iter-5/result-visual/retention.json)·원본프로브JSON을남겼다.현재보존사진23장은contact2+wow21이다.

G01·E04는 [실제5차제출영수증](iter-5/backup-receipt.json)을읽은뒤PASS로확정했다. [4차증거커밋](https://github.com/HooniKims/alluser-live-class/commit/215706c707ac41a2555977e36ac78cd758443b15)과 [5차증거커밋](https://github.com/HooniKims/alluser-live-class/commit/9bd521a8aa340114add6bccb839fb3e1c6c95a20)은각각의실제검증·평가를보존한다.이번문서정리커밋은이영수증과최종판정을기록하며,이미push된점수·증거커밋을대신하지않는다.

TaskSpace4의1회종료·p1/p2닫힘·exit0은 [종료영수증](iter-5/taskspace-finish.json)에확인했다.추가브라우저검증은필요하지않고실제5차제출영수증까지확인했다.
