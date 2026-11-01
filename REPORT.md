# 20차 — Claude 독립 검토를 반영한 화면·연출 개편

## 21차 반영 (Claude, 2026-11-01)
- 표지 제목을 "한 걸음 내딛는 에이전트 시간"으로 바꿨어요(사용자 요청).
- 영상 D(CNV AI, 「AI 에이전트 만들기 1단계」, 2026-08-18, https://youtu.be/bSpwsDM5pqo)를 0:00부터 자막 전체로 분석했어요: `research/videos/VIDEO-D.md`.
  - 원고에 반영: 4장 "1등 AI는 바뀌어도 내 기준은 남는다"(5:23), 12장 승인 건너뛰기 설정 경계(47:52, 영상과 반대 입장), 17장 결승선·울타리 비유(1:53), 19장 "모르면 누르기 전에 묻기"(32:40·35:26, 화면 문구도 수정), 25장 결과 모양은 달라도 된다(12:12), 27장 "무엇을 덜 줬나"(3:46), 29장 로마법 비유(1:13:35), 30장 새 대화는 깨끗한 머리(1:11:31), 33장 학습 시점(28:27).
  - CLI 설치, 무승인 실행, 터미널 동시 실행, 슬래시 명령은 초보 교사 범위 밖이라 가져오지 않았어요.

37장·124분. 설치·로그인 사전 과제 15~20분은 별도입니다. 참가자는 코드를 쓰지 않고, 업무 폴더 → AGENTS.md → 업무 처리 → 검토·수정 → 스킬 저장 → 새 자료 재사용을 직접 수행합니다. 30장 재사용에 10분, 33장 수업 준비에 16분을 배정하고 업무 선택·마무리 시간을 조정했습니다.

Claude의19차 독립 점수는 **75/100**입니다. 이전 자체95점은20차 연속 통과에 포함하지 않습니다. **20차-4와20차-5가 각각96점으로 두 번 연속95점 이상을 기록했고, 두 회차의 새 검증·평가·backup 커밋·원격push까지 확인했습니다. 확정 점수는80→80→80→96→96이며20차의 Codex 자체 완료 기준을 충족했습니다. Claude의 최종 독립 판정과 수업 전 실기 확인은 별도로 남아 있습니다.**

## 최종 장 목록과 시간표

| 장 | 제목 | 경과 시간 | 배정 |
|---|---|---|---|
| 1 | 한 걸음 내딛는 에이전트 시간 | 00–03 | 3분 |
| 2 | 1부. 에이전트란 무엇인가 | 03–04 | 1분 |
| 3 | 매일 쓰는 그 창, 안에서는 | 04–06 | 2분 |
| 4 | 우리만의 에이전트 | 06–08 | 2분 |
| 5 | 나의 완벽한 비서처럼 | 08–10 | 2분 |
| 6 | 같은 부탁, 다른 반응 | 10–13 | 3분 |
| 7 | 에이전트를 한 문장으로 | 13–14 | 1분 |
| 8 | 검색창에서 에이전트까지 | 14–15 | 1분 |
| 9 | 에이전트를 분해해 보면 | 15–18 | 3분 |
| 10 | 에이전트는 이렇게 일해요 | 18–20 | 2분 |
| 11 | 일이 여러 개면 AI도 여러 명일까 | 20–21 | 1분 |
| 12 | 얼마나 맡길까 | 21–23 | 2분 |
| 13 | 오해와 진실 | 23–25 | 2분 |
| 14 | 잘하는 일, 아직 어려운 일 | 25–27 | 2분 |
| 15 | 학교에서는 어디에 쓸까 | 27–29 | 2분 |
| 16 | 2부. 일을 맡기는 기본기 | 29–30 | 1분 |
| 17 | 맡길 때는 다섯 가지만 | 30–34 | 4분 |
| 18 | 오늘은 ChatGPT 앱의 Codex로 | 34–38 | 4분 |
| 19 | 지켜보다가 끼어들기 | 38–41 | 3분 |
| 20 | 실습 전에 지킬 것 | 41–43 | 2분 |
| 21 | 업무 폴더를 열고, 내 기준 만들기 | 43–51 | 8분 |
| 22 | 3부. 직접 맡겨 보기 | 51–52 | 1분 |
| 23 | 먼저, 끝나면 남을 것 | 52–53 | 1분 |
| 24 | 실습 1 미리 보기 | 53–55 | 2분 |
| 25 | 실습 1 · 매주 회의 정리를 맡기기 | 55–67 | 12분 |
| 26 | 결과는 이 네 곳을 대조해요 | 67–71 | 4분 |
| 27 | 실습 2 · 고치고, 기준도 남기기 | 71–77 | 6분 |
| 28 | 잠깐 쉬어 가요 | 77–82 | 5분 |
| 29 | 지침은 약속, 스킬은 업무 순서 | 82–85 | 3분 |
| 30 | 실습 3 · 검토한 일을 스킬로 | 85–95 | 10분 |
| 31 | 고친 기준도 다음에 쓰기 | 95–97 | 2분 |
| 32 | 같은 스킬, 새 자료로 다시 | 97–98 | 1분 |
| 33 | 수업 준비 · 내 트랙을 골라요 | 98–114 | 16분 |
| 34 | 내 업무, 무엇부터 맡길까 | 114–115 | 1분 |
| 35 | 얼마나 줄었고, 무엇을 고쳤나요 | 115–118 | 3분 |
| 36 | 폴더에서 재사용까지 | 118–120 | 2분 |
| 37 | 다음 주에 다시 맡길 일 하나 | 120–124 | 4분 |

## 우와 포인트와 첫 3초

| 장 | 참가자가 처음 보는 3초 | 전달할 의미 |
|---|---|---|
| 1 | 접힌 작업대가 커지며 펴지고 제목 단어가 돌아서며 세 결과가 결합 | 폴더·지침·반복 절차를 직접 만든다 |
| 5 | 포스터에서 다섯 역할 카드가 제자리로 날아가고 선으로 연결 | 친숙한 비서 비유를 에이전트 역할과 연결 |
| 9 | 여섯 부품이 크게 분리됐다가 가운데 핵심으로 재조립 | 자료·도구·지침·권한이 함께 작동 |
| 24 | 빈 폴더가 열리고 자료·지침·스킬 문서가 내려와 결합 | 스킬은 결과를 검토한 뒤 남긴다 |
| 32 | 18이 크게 등장한 뒤 새 입력이 오고 옆에 15가 뒤집혀 등장 | 같은 절차를 쓰되 새 숫자는 다시 계산 |
| 36 | 큰 6과 여섯 정거장이 나타나고 곡선 길이 연결 | 폴더부터 재사용까지 순서를 회상 |
| 37 | 큰 6 주위로 단계가 모이고 다음 주 실행 약속이 나타남 | 연수 뒤 반복할 업무와 검토 기준을 남김 |

모션 줄이기에서는 완성 상태를 보여 줍니다. 큰 개념 장면의 다시 보기는 각 탭에서 동작하며, 실제 앱 시연 모형의 강사·참가자 재생 동기화는 유지합니다. 24·32장은 큰 그림에서 버튼으로 시연 모형을 열 수 있습니다. 실제 앱 메뉴 녹화나 실제 모델 실행 결과로 소개하지 않습니다.

## 생성 이미지·비유 짤

1·22장은 `agent-studio.webp`, 2장은 `new-colleague.webp`, 16장은 `approval-tray.webp`를 크게 사용해 첫 만남·맡기는 기준·직접 만들기를 구분합니다. 새 비유 이미지 8개는 같은 청록·코랄 종이 로봇을 주인공으로 제작했습니다. 각 1200×900 WebP, 89~131KB이며 글자는 HTML입니다. [전체 프롬프트·검토 기록](public/assets/gen/PROMPTS.md).

| 장 | 새 파일 | 큰 캡션·개념 |
|---|---|---|
| 6 | meme-overdelivery.webp | 부탁은 한 줄. 결과는 산더미. → 맡길 범위 |
| 12 | meme-keys.webp | 교무실 열쇠를 전부 줬다고요? → 권한 |
| 14 | meme-confident-error.webp | 부탁은 종. 결과는 케이크. → 요청과 결과 대조 |
| 19 | meme-approval.webp | 초안은 끝! 보내기는 선생님 차례. → 승인 |
| 20 | meme-no-instructions.webp | 첫 출근인데, 설명서는 없어요. → 지침 |
| 26 | meme-date-conflict.webp | 같은 일정. 날짜는 제각각. → 원문 대조 |
| 29 | meme-coffee.webp | 또 설명할 뻔… 매뉴얼이 있네요! → 스킬 |
| 31 | meme-stop-send.webp | 전송 1초 전. 날짜가 왜 다르죠? → 검토한 기준 저장 |

짤은 큰 이미지가 먼저 나오고 버튼 한 번으로 원래 개념 설명을 보여 줍니다. ‘짤 다시 보기’로 돌아갈 수 있습니다. 웃음을 위한 과장과 실제 기능·처리 시간은 구분합니다.

## 반복별 점수 변화

| 회차 | 점수 | 판정 |
|---|---:|---|
| 19차 최종 · Claude 독립 | 75/100 | 작은 이미지·약한 제목·768px 스크롤 지적 |
| 20차-1 | **80/100** | 원점수81. 줄바꿈·재생 버튼·시연 공유 회귀, 전체검사 중단. 미통과 |
| 20차-2 | **80/100** | 원점수89. 기본·패널·커서·공유 화면 개선 확인. 모바일 캡션·도움 안내, 닫힌 원문 측정과 보충 수집기 오류. 미통과 |
| 20차-3 | **80/100** | 원점수92. 전체·보충 검사 통과 뒤 760px의24·32장 결과 카드 파일명 잘림2건 확인. 최종 감사178/179, 미통과 |
| 20차-4 | **96/100** | 전체4,330/0·보충1,321/0·최종 감사186/186·수동 실패0. 첫 번째95점 이상 |
| 20차-5 | **96/100** | 새 전체4,330/0·보충1,321/0·최종 감사186/186·수동 실패0. 두 번째95점 이상, 실제backup제출 확인 |

20차부터 별도로95점 이상을 두 번 연속 달성해야 완료입니다. 현재 연속95점 횟수는2입니다.5차 실제 커밋·원격push와 영수증까지 확인해 Codex 자체 완료 기준을 충족했습니다. 항목별 근거와 다음 수정은 [DESIGN-REVIEW.md](DESIGN-REVIEW.md)와 [3차 검토 기록](verification/round20/iter-3/review.md)에 기록합니다.

## 검증과 제출

- `npm run test:ui -- --space 4 --iter N`: ego lite, localhost:8787. 한 명령이 같은 Ego 프로세스에서 전체→보충 검사를 순차 실행합니다. 1366×768·760×860·390×844의 세 역할·두 테마와1920×1080 발표 두 테마를 검사하고, 최신 `run-*.status.json`으로 현재 호출과 두 보고서를 연결합니다.
- `npm test`, `npm run typecheck`: 기존 단위 검사를 유지하고 간결한 안내와 복사 원문 보존 검사를 추가했습니다.
- 첫 화면·실제 텍스트 줄바꿈·이미지 가시 면적·짤 전환·우와 시작/중간/끝·단계별 복사·기존 시연/수업 기능을 함께 확인합니다.
- 회차별 참가자·발표 접촉 시트 두 장과 우와 장면 21장, 실제 문제 장면만 남깁니다. 지난 회차 이미지는 다음 커밋 전에 삭제합니다.
- 7종 가상 자료 ZIP과 트랙·검토 메모의 로컬 저장, 원고 37장·124분을 유지합니다. 21·33장 복사 원문은 19차와 같습니다.
- backup에만 커밋·push합니다. 시작 main: `4c43672908c0658ae5f9ea44a34f3bab1596afe8`. main push·배포·로그인·secret 설정 금지를 유지합니다.


20차-3 결과는 서로 다른 검사 범위를 구분해 기록합니다.

| 근거 | 결과 | 해석 |
|---|---|---|
| [전체 manifest](verification/round20/iter-3/manifest.json) | 4,330체크·실패0 | 기본740·실습패널1300·커서640·짤480·우와21프레임 등 선언된 범위 통과 |
| [보충 manifest](verification/round20/iter-3/normal-supplement.json) | 1,281체크·실패0 | 정상모션74·실습16·키보드32·원문40상태/300블록·실제HTTP ZIP7·모바일캡션4 통과 |
| [결과 카드 별도 프로브](verification/round20/iter-3/result-visual/result-card-manifest.json) | 4상태·기존 검사19건·실패0 | 기존 검사는 자기 카드 밖으로 나간 파일명까지 잡지 못했음 |
| [수동 검토](verification/round20/iter-3/manual-review.json) | 실제 잘림2건 | 760×860 참가자 밝음·모션 줄이기의24·32장 `change-log.md` 끝이 잘림 |
| [최종 감사](verification/round20/iter-3/final-audit.json) | 179건 중178통과·1실패, `ok=false` | `zero_manual_review_failures`가 수동 실패2건을 반영. 최종 통과 아님 |

24·32장 파일명은 자기 카드 오른쪽을 각각17.328px·21px 벗어났고, 결과 창에는9px·13px의 내부 가로 스크롤이 생겼습니다. 스크롤로 끝에 접근할 수 있어도 카드 안에 온전한 파일명이 보인다는 기준을 충족하지 않습니다. [24장 실사진](https://github.com/HooniKims/alluser-live-class/tree/2bd02d297eeb9fe37bc00b1bab87366e2c287338/verification/round20/iter-3/result-visual/result-760x860-student-light-24-workspace.jpg)과 [32장 실사진](https://github.com/HooniKims/alluser-live-class/tree/2bd02d297eeb9fe37bc00b1bab87366e2c287338/verification/round20/iter-3/result-visual/result-760x860-student-light-32-workspace.jpg)에 남겼습니다.

사전 제품159파일·검증34파일의 경로와 SHA-256, 14개 복사 원문·37장/124분 보존은 최종 감사에서 확인했습니다. 단위16개·typecheck도 통과했습니다. 이 검증은 실제 교사 계정의 Codex 실행·교육과정 정합성·업무 절감 시간을 증명하지 않습니다. 그라데이션 자동 대비 제외 범위는 [정적 대비 근거](verification/round20/contrast-audit.md)와 함께 읽습니다.

다음 회차에는 결과 카드가 최소250px을 확보하도록 자동 줄 배치를 바꾸고, 20구성×2시연의40상태에서 파일명 Range가 자기 카드 안에 들어오는지 검사합니다. 1920px 발표 화면의21·33장 안내 글자도 키운 뒤 전체와 보충 검사를 새로 실행합니다. 20차-2 원본 이미지는 [backup e447cae](https://github.com/HooniKims/alluser-live-class/tree/e447caea5ea82639f158ceec332f1cb4b41d0792/verification/round20/iter-2)에서 확인할 수 있습니다.


20차-4 최종 근거는 [4차 검토 기록](verification/round20/iter-4/review.md)에 연결합니다.3차의250px 계획은 위 당시 기록으로 보존했고, 실제4차는 B안202px·파일명22px과 compact 배지 여백 조정으로 마쳤습니다. 발표21·33장의 안내도 확대했습니다.

| 4차 근거 | 결과 |
|---|---|
| [전체 manifest](verification/round20/iter-4/manifest.json) | 4,330체크·실패0 |
| [보충 manifest](verification/round20/iter-4/normal-supplement.json) | 1,321체크·실패0. 정상74·실습16·키보드32·원문40상태/300블록·HTTP ZIP7·모바일4 |
| 결과 파일명 | 40상태·120카드·240개 Range 조각. 모든 자기 카드 내용·테두리 경계 초과량0 |
| [새 결과 프로브](verification/round20/iter-4/result-visual/result-card-manifest.json)·[시각 검토](verification/round20/iter-4/result-visual/visual-review.json) | 4상태·19체크·실패0.760px 파일명·배지 온전. 배지 누락 의심은 원본 개별 열람·SHA·픽셀 대조 후 철회 |
| [수동 검토](verification/round20/iter-4/manual-review.json)·[최종 감사](verification/round20/iter-4/final-audit.json) | 수동 실패0, 감사186/186통과·ok=true |
| [점수·소스 영수증](verification/round20/iter-4/score-and-source-receipt.json) | 제품159·검증34 변경0, 감사기 SHA 별도 기록, 단위16·typecheck 통과,96점·연속1회 |

남은4점은 실제 계정·교육과정 확인 전(-1), 초보 교사 시간 리허설 전(-1),6·19장 서류더미 비유 반복(-1),37장 모션의 상대적으로 약한 변화(-1)입니다. [참가자 접촉 시트](https://github.com/HooniKims/alluser-live-class/tree/215706c707ac41a2555977e36ac78cd758443b15/verification/round20/iter-4/contact-participant-1366x768.jpg), [발표 접촉 시트](https://github.com/HooniKims/alluser-live-class/tree/215706c707ac41a2555977e36ac78cd758443b15/verification/round20/iter-4/contact-presentation-1920x1080.jpg), [37장 시작](https://github.com/HooniKims/alluser-live-class/tree/215706c707ac41a2555977e36ac78cd758443b15/verification/round20/iter-4/wow-37-finale-start.jpg)·[중간](https://github.com/HooniKims/alluser-live-class/tree/215706c707ac41a2555977e36ac78cd758443b15/verification/round20/iter-4/wow-37-finale-mid.jpg)·[끝](https://github.com/HooniKims/alluser-live-class/tree/215706c707ac41a2555977e36ac78cd758443b15/verification/round20/iter-4/wow-37-finale-end.jpg)을 근거로 읽었습니다.

4차 검토 당시 사진은 접촉 시트2장·우와21장, 총23장이었습니다. 해당4차 사진은5차 뒤 정리했으며 원본은 [backup215706c](https://github.com/HooniKims/alluser-live-class/tree/215706c707ac41a2555977e36ac78cd758443b15/verification/round20/iter-4)에 있습니다. 긍정 결과 사진8장은 검토 후 정리했고 [시각 검토](verification/round20/iter-4/result-visual/visual-review.json)·[보관 기록](verification/round20/iter-4/result-visual/retention.json)에 SHA와 관찰을 남겼습니다. 이전3차 사진과 사전4차 사진51장의 [정리 영수증](verification/round20/iter-4/previous-image-retention.json)을 보존했으며,3차 원본은 [backup 2bd02d2](https://github.com/HooniKims/alluser-live-class/tree/2bd02d297eeb9fe37bc00b1bab87366e2c287338/verification/round20/iter-3)에서 확인할 수 있습니다.


20차-5의 새 근거는 [5차 검토](verification/round20/iter-5/review.md)와 [최종48개 연결표](verification/round20/final-requirements.md)에 연결합니다.

| 5차 근거 | 확인된 결과 |
|---|---|
| [전체](verification/round20/iter-5/manifest.json)·[보충](verification/round20/iter-5/normal-supplement.json) | 새 전체4,330/0·보충1,321/0. 단일 실행passed/passed·ok=true·종료코드0 |
| 새 파일명·원문 | 결과40상태·120파일명·240 Range 조각 모두 자기 카드 초과0. 원문40상태·300블록 검증 |
| [새 프로브](verification/round20/iter-5/result-visual/result-card-manifest.json)·[시각 검토](verification/round20/iter-5/result-visual/visual-review.json) | 보충 이후4상태·19/0,8장 개별 검토에서 파일명·배지 온전 |
| [수동 검토](verification/round20/iter-5/manual-review.json)·[최종 감사](verification/round20/iter-5/final-audit.json) | 수동 실패0·감사186/186통과 |
| [점수·소스 영수증](verification/round20/iter-5/score-and-source-receipt.json) | 제품159·검증34 변경0.96점·연속2회.5차9bd521a 실제commit/push 영수증 확인 |

새 [참가자 접촉 시트](verification/round20/iter-5/contact-participant-1366x768.jpg)·[발표 접촉 시트](verification/round20/iter-5/contact-presentation-1920x1080.jpg)와 우와21장을 검토했습니다.6·19장 비유 반복과 [37장 시작](verification/round20/iter-5/wow-37-finale-start.jpg)·[중간](verification/round20/iter-5/wow-37-finale-mid.jpg)·[끝](verification/round20/iter-5/wow-37-finale-end.jpg)의 상대적으로 약한 변화는 감점을 유지했습니다. 실제 계정·교육과정 확인, 초보 교사 시간 리허설도 미확인이므로 각각1점씩 감점했습니다.5차도14/19/10/10/14/9/10/10으로96점입니다.

현재 사진은5차 접촉 시트2장·우와21장, 총23장만 남겼습니다. 긍정 결과사진8장은 [시각 검토](verification/round20/iter-5/result-visual/visual-review.json)·[보관 기록](verification/round20/iter-5/result-visual/retention.json)에SHA를 남기고 정리했습니다. 이전4차 사진23장은 [정리 영수증](verification/round20/iter-5/previous-image-retention.json)과 [backup215706c](https://github.com/HooniKims/alluser-live-class/tree/215706c707ac41a2555977e36ac78cd758443b15/verification/round20/iter-4)에서 확인합니다.4차·5차의 결과를 같은 실행으로 합치지 않았습니다.

TaskSpace4는2026-10-31T22:04:27.576Z에 한 번 종료했고 p1·p2도 닫혔다. [종료 영수증](verification/round20/iter-5/taskspace-finish.json)과 로그의 exit0을 확인했다. 이번 검증을 위한 추가 브라우저 실행은 필요하지 않습니다.5차 제출 영수증도 확인했습니다.

5차 점수·증거는 [5차 커밋](https://github.com/HooniKims/alluser-live-class/commit/9bd521a8aa340114add6bccb839fb3e1c6c95a20)으로 제출했고 [제출 영수증](verification/round20/iter-5/backup-receipt.json)에서2026-10-31T22:06:23.590263Z의remoteBackup 일치와main 기준 유지,제품·검증 변경0을 확인했다. [4차 커밋](https://github.com/HooniKims/alluser-live-class/commit/215706c707ac41a2555977e36ac78cd758443b15)은 그 조상이다. [최종48개 연결표](verification/round20/final-requirements.md)의48개를 명시된 범위에서PASS로 확정한다. 수업 전 실제 계정·학교정책·교육과정·초보 교사 수행 시간·학교PC/프로젝터 확인과 Claude의 최종 독립 판정은 계속 남긴다.

## 남은 확인 사항

- Codex 자체 검증·채점·제출 기준은 완료했습니다. Claude의 최종 독립 판정은 별도입니다.
- 학교 PC·프로젝터에서 모션 재생과 제목·긴 복사문의 원거리 가독성을 확인합니다.
- 실제 사용할 교사 계정에서 Codex 진입, 폴더 쓰기 권한, AGENTS.md 적용, 비Git 폴더의 스킬 발견·새 대화 호출, 사용 한도를 수업 전에 리허설합니다. 경로를 읽게 하는 우회와 자동 발견 성공을 구분합니다.
- 7종 자료는 가상 입력과 검토 기준이며 실제 Codex 실행 결과가 아닙니다. 시간표는 진행 설계입니다. 절감 시간은 준비·검토·수정을 포함해 측정하기 전까지 주장하지 않습니다.
- 성취기준·교과서 원문은 비워 뒀습니다. 수업에 사용하기 전에 교사가 NCIC·교과서 원문으로 확인합니다. 그 전 결과는 교육과정 정합성 미확인 초안입니다.
- 공식 기능 확인 기록: [출처 조회 기록](content/round19-source-checks.json), [18차 설계 근거](research/codex-agent/PLAN.md). 계정별 설치·권한·요금 한도는 수업 전 다시 확인합니다.
- 최종 판정은 Claude의 독립 검토입니다. 여기의 점수는 Codex 자체 채점입니다.
