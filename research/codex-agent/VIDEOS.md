# Codex 영상 조사 기록

조사일: 2026-11-01 KST. 한·영 검색어 **12개**, 중복 제거 후보 **49개**, 전체 자막 검토 **8개**. [검색·메타데이터 원장](videos.json), [공식 대조와 개편안](PLAN.md).

후보 메타데이터를 읽은 것과 전체 내용을 검토한 것을 구분한다. 추가 자막 3개는 수집만 했고 8개 검토 수에 넣지 않았다. 자동 자막 원문은 저작물 전체 재배포를 피하려고 임시 로컬 파일에 보관하고 저장소에는 언어·해시·끝 시각·검토 상태만 남겼다. 영상의 개인 경험을 제품의 보장된 기능으로 인용하지 않는다.

사용자 요청에 따라 검토 영상 모두 `&t=0s`로 다시 열고 플레이어를 0:00으로 되돌렸다. 0%, 10% 간격과 마지막 구간을 Computer Use로 캡처했다. 탐색 막대가 먼저 갱신되고 화면이 늦게 바뀌는 경우를 발견해, 실제 재생이 진행된 뒤 정지하고 캡처를 교체했다. 파일명은 최초 요청 위치이며 실제 관측 시각은 manifest를 따른다. 각 영상의 자막은 첫 발화부터 마지막 발화까지 빠짐없이 검토하고 아래 표가 전체 재생 시간을 연속으로 덮도록 정리했다. **전체 자막 검토 + 전 구간 화면 표집이며, 모든 프레임 확인이나 연속 전편 시청을 뜻하지 않는다.** 화면 표집 사이의 내용을 화면만으로 확인했다고 주장하지 않는다. 메타데이터와 플레이어 총길이가 1초 차이 나는 영상은 실제 관측 시각을 manifest에 기록했다.

[전체 화면 갤러리](frames/index.html) · [관측 시각](frames/manifest.json)

## 검색어

- Q01: 코덱스 에이전트 만들기
- Q02: Codex 앱 비개발자
- Q03: AGENTS.md 업무 자동화
- Q04: Codex skills 만들기
- Q05: Codex 교사
- Q06: Codex desktop non developer workflow
- Q07: Codex personal assistant agent
- Q08: Codex skills document automation
- Q09: Codex AGENTS.md tutorial
- Q10: Codex app teacher lesson planning
- Q11: Codex spreadsheet meeting notes automation
- Q12: Codex skill creator tutorial

## 전체 자막을 검토한 8개

### "왕초보도 가능합니다" 코덱스 AI 에이전트로 직원 만드는 법 | 설치부터 자동화까지

[돈버는하마 · 2026-10-26 · 18:03](https://www.youtube.com/watch?v=VJMPZwhtu3A&t=0s) · 선정: 비개발자 업무 도입. [자막 검증 기록](sources/caption-VJMPZwhtu3A.json)

목표와 불편한 반복 업무를 먼저 말하게 하는 도입. 직원 비유는 쓸 수 있지만 검토 생략·전면 위임 주장은 채택하지 않는다.

**강의 판단:** A 회의록·B 설문을 첫 성공으로. 전체 접근, 가격, 모델명은 공식 문서로 대체.

| 검토 구간 | 내용·형식 |
|---|---|
| 00:00–03:40 | 사람의 반복 업무와 에이전트 비유 |
| 03:40–07:20 | 설치·계정·요금제 설명 |
| 07:20–11:00 | 프로젝트와 작업 환경 |
| 11:00–14:40 | 목표·불편한 일에서 구체적 업무 요청으로 |
| 14:40–18:03 | 용어 정리와 활용 권유·마무리 |

[0:00 캡처](frames/VJMPZwhtu3A-0000.png) · [마지막 구간](frames/VJMPZwhtu3A-end.png)

### 선생님을 위한 코덱스 입문: 프로젝트부터 스킬과 자동화까지 [기본편]

[주니쌤 TV · 2026-05-31 · 16:36](https://www.youtube.com/watch?v=ZLj3RWheCdI&t=0s) · 선정: 교사 반복 업무 우선. [자막 검증 기록](sources/caption-ZLj3RWheCdI.json)

진도 메모→아침 브리핑→오후 확인이라는 반복 업무가 구체적이다. 스킬은 매번 설명하던 절차를 저장하는 장치로 설명한다.

**강의 판단:** PLAN의 수업 준비 트랙·새 자료로 재실행에 반영. 영상의 전체 접근도 폴더 안 샌드박스라는 설명은 공식 권한 문서와 불일치해 제외.

| 검토 구간 | 내용·형식 |
|---|---|
| 00:00–00:52 | 교사를 위한 코덱스 사용법 소개 |
| 00:52–01:21 | 새 채팅 화면과 기본 버튼 살펴보기 |
| 01:21–02:17 | 플랜 모드로 계획을 먼저 세우는 방법 |
| 02:17–03:14 | 목표 추진 기능의 활용 상황과 주의점 |
| 03:14–05:00 | 권한, 추론 단계, 모델, 속도 설정 기준 |
| 05:00–05:31 | 마이크 입력으로 말하듯 요청하는 방법 |
| 05:31–06:27 | 프로젝트 폴더를 꼭 만들어야 하는 이유 |
| 06:27–08:24 | 검색 기능과 플러그인의 개념 |
| 08:24–09:31 | 교사에게 유용한 플러그인 추천 |
| 09:31–11:51 | 스킬의 의미와 반복 업무 절차화 |
| 11:51–13:51 | 자동화로 아침 진도 브리핑과 메모 보고 만들기 |
| 13:51–15:22 | 오후 진도 확인, 시험 범위 계산, 수업 진도 관리 |
| 15:22–16:36 | 자동화 운영 조건과 다음 강의 예고 |

[0:00 캡처](frames/ZLj3RWheCdI-0000.png) · [마지막 구간](frames/ZLj3RWheCdI-end.png)

### PPT 만들기 이제 맡기세요 | 교사용 코덱스 활용법

[주니쌤 TV · 2026-05-10 · 18:31](https://www.youtube.com/watch?v=L2V5VbzX-kc&t=0s) · 선정: 교사용 결과 검토 사례. [자막 검증 기록](sources/caption-L2V5VbzX-kc.json)

수업 PPT 생성 후 역사 사진·지도 오류를 검토하는 부분이 중요하다. 입력·저장 폴더·결과를 분리한다.

**강의 판단:** 실습 E1/M1은 활동지·평가 문항 검토를 우선. 이미지 생성·장시간 PPT 제작은 선택 심화. 영상의 권한·플랜 설명과 구형 모델명은 현재 공식 문서로 대체.

| 검토 구간 | 내용·형식 |
|---|---|
| 00:00–00:47 | 코덱스 강의 로드맵 |
| 00:47–01:44 | 코덱스 설치 방법 |
| 01:44–02:27 | 로그인과 첫 화면 |
| 02:27–02:59 | 새 채팅과 기본 화면 이해 |
| 02:59–03:35 | 프로젝트 폴더를 먼저 만드는 이유 |
| 03:35–04:56 | 권한 설정 방법 |
| 04:56–05:50 | 모델과 추론 강도 선택 |
| 05:50–06:55 | 사용량 한도 확인 |
| 06:55–07:39 | 코덱스로 수업자료 PPT 만들기 예시 |
| 07:39–08:34 | 인포그래픽 프롬프트 작성법 |
| 08:34–09:50 | ImageGen 스킬이 필요한 이유 |
| 09:50–10:24 | 달러 표시로 ImageGen 스킬 불러오기 |
| 10:24–10:54 | 결과 저장 폴더 지정하기 |
| 10:54–11:54 | 교과서 내용을 목차로 넣는 방법 |
| 11:54–12:22 | PPT 장수와 가독성 조절 |
| 12:22–13:03 | 작업 시간을 AI에게 맡기는 이유 |
| 13:03–13:32 | 생성된 인포그래픽 결과 확인 |
| 13:32–14:24 | 사진과 지도 오류 검토 방법 |
| 14:24–15:04 | 최종 결과물 확인 |
| 15:04–15:38 | 이미지를 PPT로 합치는 방법 |
| 15:38–16:19 | 코덱스를 여러 작업에 동시에 쓰는 법 |
| 16:19–17:10 | 교사는 결과를 검토하는 역할로 바뀐다 |
| 17:10–18:02 | 프롬프트 공유 안내 |
| 18:02–18:31 | 다음 영상 예고와 댓글 요청 |

[0:00 캡처](frames/L2V5VbzX-kc-0000.png) · [마지막 구간](frames/L2V5VbzX-kc-end.png)

### How PMs use the Codex app

[OpenAI · 2026-02-09 · 02:20](https://www.youtube.com/watch?v=6OiE0jIY93c&t=0s) · 선정: 공식 비개발 직군 사례. [자막 검증 기록](sources/caption-6OiE0jIY93c.json)

PM이 버튼 의미를 물은 뒤 팀에 확인하고 제거한다. PR 실패를 스킬로 처리하고 다음 작업을 위해 절차를 고친다.

**강의 판단:** 피드백→수정→검토한 절차 저장에 반영. Buildkite 토큰·PR은 교사 실습에서 제외. 스킬 개선을 모델 학습으로 표현하지 않는다.

| 검토 구간 | 내용·형식 |
|---|---|
| 00:00–00:16 | 제품 담당자의 작업 맥락 소개 |
| 00:16–00:32 | A confusing button and a quick team check |
| 00:32–00:46 | Delete the button, then hit a PR failure |
| 00:46–01:09 | Use the Buildkite skill instead of digging through logs |
| 01:09–01:20 | Install the Buildkite token |
| 01:20–01:53 | Update the skill so it works next time |
| 01:53–02:06 | Inductive loop: feedback - fix - improve the skill |
| 02:06–02:20 | Compounding payoff: Codex gets better over time |

[0:00 캡처](frames/6OiE0jIY93c-0000.png) · [마지막 구간](frames/6OiE0jIY93c-end.png)

### Codex skills: the 5-minute beginner guide

[No Code MBA · 2026-07-31 · 05:07](https://www.youtube.com/watch?v=utODI3bPWw4&t=0s) · 선정: 짧은 스킬 입문. [자막 검증 기록](sources/caption-utODI3bPWw4.json)

신입 직원 안내서 비유, 필요한 절차만 불러오기, 특정 문체 규칙을 스킬로 만든 뒤 새 대화에서 검증한다.

**강의 판단:** old28~32에 생성보다 새 대화·다른 입력 재검증을 강화. 녹화로 절차 만들기 기능은 이번 공식 확인 범위 밖이라 핵심 실습에 넣지 않는다.

| 검토 구간 | 내용·형식 |
|---|---|
| 00:00–01:41 | Stop pasting the same instructions into AI |
| 01:41–02:23 | Where skills live in Codex (+ GitHub installs) |
| 02:23–03:12 | Creating your first skill (no em dashes) |
| 03:12–04:11 | Testing it in a fresh chat |
| 04:11–05:07 | Record and replay — skills from a screen recording |

[0:00 캡처](frames/utODI3bPWw4-0000.png) · [마지막 구간](frames/utODI3bPWw4-end.png)

### Automate tasks with the Codex app

[OpenAI · 2026-02-03 · 04:35](https://www.youtube.com/watch?v=xHnlzAPD9QI&t=0s) · 선정: 공식 자동화 패턴. [자막 검증 기록](sources/caption-xHnlzAPD9QI.json)

커밋 요약·스킬 개선·AGENTS 업데이트·오류 분류·PR 유지 등 반복 작업 묶음을 시연한다.

**강의 판단:** 교사 업무가 실제 시연된 영상은 아니다. 아침 업무 목록으로 번역하되 예약 실행은 선택. 승인 없이 지침을 계속 바꾸는 흐름은 기본 실습에서 제외.

| 검토 구간 | 내용·형식 |
|---|---|
| 00:00–00:18 | Automating the "unfun" work |
| 00:18–00:47 | Morning commit pulse |
| 00:47–01:20 | Upskill: improve skills overnight |
| 01:20–01:48 | AGENTS.md updates |
| 01:48–02:55 | Sentry triage automation |
| 02:55–03:22 | Merge conflicts and CI pain |
| 03:22–04:05 | Keeping PRs green |
| 04:05–04:35 | Auto-fixing CI and conflicts |

[0:00 캡처](frames/xHnlzAPD9QI-0000.png) · [마지막 구간](frames/xHnlzAPD9QI-end.png)

### Building a Codex Skill for Box: Adding Context, Guardrails, and Workflows

[Box · 2026-03-20 · 05:50](https://www.youtube.com/watch?v=Q3L-5KXX2SE&t=0s) · 선정: 공식 업무 파일 분류 사례. [자막 검증 기록](sources/caption-Q3L-5KXX2SE.json)

SKILL.md·참고·스크립트 구조, 경로 선택·비용·대체 절차, 파일 목록→계획→승인→이동→검증 순서를 보여 준다.

**강의 판단:** A/B/C에서 입력 목록·계획·결과 검증 순서를 차용. Box 연결·대량 이동 대신 복사본과 outputs만 사용하는 초보 실습.

| 검토 구간 | 내용·형식 |
|---|---|
| 00:00–00:35 | Context for coding agents |
| 00:35–01:15 | Structure of a Codex skill |
| 01:15–02:35 | Skill configuration and rules |
| 02:35–03:15 | Bulk operations workflow |
| 03:15–05:13 | Demonstrating file sorting |
| 05:13–05:50 | Getting started with Codex |

[0:00 캡처](frames/Q3L-5KXX2SE-0000.png) · [마지막 구간](frames/Q3L-5KXX2SE-end.png)

### OpenAI Codex Tutorial #6 - Using the AGENTS.md file

[Net Ninja · 2025-10-04 · 04:44](https://www.youtube.com/watch?v=NlNuoH5PPl4&t=0s) · 선정: 지침 파일 기초. [자막 검증 기록](sources/caption-NlNuoH5PPl4.json)

프로젝트 루트 AGENTS.md를 생성하고 사람이 읽어 수정·유지하는 과정을 보여 준다.

**강의 판단:** 실습에는 초보가 직접 읽을 한국어 지침만 준비. 영상의 CLI init·Git 커밋은 요구하지 않는다. 전역/하위 지침 우선순위는 공식 문서로 보충.

| 검토 구간 | 내용·형식 |
|---|---|
| 00:00–01:56 | Understanding agents files |
| 01:56–03:48 | Generating the agents file |
| 03:48–04:44 | Maintaining the guidelines |

[0:00 캡처](frames/NlNuoH5PPl4-0000.png) · [마지막 구간](frames/NlNuoH5PPl4-end.png)

## 후보 전체

상세 검토 8개 외에는 채택 근거로 사용하지 않았다. 검색 결과 수·조회수는 조회 시점 값이며 내용 품질을 보장하지 않는다.

| 영상 | 채널·날짜 | 길이 | 검색어 | 상태 |
|---|---|---|---|---|
| ["왕초보도 가능합니다" 코덱스 AI 에이전트로 직원 만드는 법 · 설치부터 자동화까지](https://www.youtube.com/watch?v=VJMPZwhtu3A&t=0s) | 돈버는하마 · 2026-10-26 | 18:03 | Q01 | 전체 자막 검토 |
| [왕초보도 따라할 수 있는 AI 에이전트 비서 만들기 · 클로드코드, 코덱스 유저 모두 가능 #codex #claude](https://www.youtube.com/watch?v=3lYjaPm5FwA&t=0s) | 윤자동 · 2026-05-29 | 79:27 | Q01 | 메타데이터 후보 |
| [AI 에이전트, 어렵게 생각했는데 직접 만들어보니](https://www.youtube.com/watch?v=fW7axMVPnQQ&t=0s) | SURVIVAL AI · 2026-10-16 | 23:33 | Q01, Q03 | 메타데이터 후보 |
| [AI에게 맡기는 주식 자동매매 - Codex와 NH투자증권 API로 투자 에이전트 만들기](https://www.youtube.com/watch?v=CGDibbwGfvk&t=0s) | 조코딩 JoCoding · 2026-09-01 | 21:34 | Q01 | 메타데이터 후보 |
| [Codex는 코딩 도구가 아닙니다. 직장인을 위한 최고의 자동화 도구입니다.](https://www.youtube.com/watch?v=_qwow5Zy6dQ&t=0s) | 일잘러 장피엠 · 2025-11-14 | 46:35 | Q01 | 자막 수집만 |
| [Codex 2026 기초 가이드ㅣ핵심 기능 설명, 실습까지 바로 따라하세요](https://www.youtube.com/watch?v=iupJvraoVow&t=0s) | 이동훈의 루트AI · 2026-06-05 | 11:22 | Q02 | 메타데이터 후보 |
| [[Full] 비개발자 초보자를 위한 코덱스 사용법 · Codex Tutorial](https://www.youtube.com/watch?v=Q6S9L8hCWok&t=0s) | 감자나라ai · 2026-05-24 | 110:34 | Q02 | 자막 수집만 |
| [[H/L] 비개발자를 위한 챗GPT vs 코덱스, Codex 핵심 차이점은?](https://www.youtube.com/watch?v=VImGrQOwOL4&t=0s) | 감자나라ai · 2026-05-26 | 09:03 | Q02 | 메타데이터 후보 |
| [고품질 코덱스 초보자 가이드 (2026)](https://www.youtube.com/watch?v=wG5Uot1cMv0&t=0s) | Greenkokki AI · 2026-05-12 | 21:49 | Q02, Q04 | 메타데이터 후보 |
| [Codex가 최고라는 소문 직접 검증합니다, 세팅부터 실전 앱 개발까지 전 과정 공개 (feat. OpenAI)](https://www.youtube.com/watch?v=ZDfNfEGo7Fc&t=0s) | 빌더 조쉬 Builder Josh · 2026-05-20 | 64:31 | Q02, Q04 | 메타데이터 후보 |
| [ego lite, 이거 하나면 자동화 다 필요 없습니다 · 사용법 총정리 [에고라이트]](https://www.youtube.com/watch?v=3Eou-uRhOGY&t=0s) | Aiden의 친절한 AI · 2026-10-31 | 11:42 | Q03 | 메타데이터 후보 |
| [제발 카피하세요. · 클로드 AI 업무 자동화 3단계](https://www.youtube.com/watch?v=hLNn4mDhR9c&t=0s) | Greenkokki AI · 2026-06-23 | 11:21 | Q03 | 메타데이터 후보 |
| [제미나이 스파크(Spark) 사용법 총정리 · 하루 종일 일하는 AI 직원(에이전트) 만들기](https://www.youtube.com/watch?v=_qI7NjHwp5Q&t=0s) | 홍아린 AI · 2026-10-14 | 11:35 | Q03 | 메타데이터 후보 |
| [ChatGPT Work 완벽 가이드, 세팅부터 자동화까지 이 영상 하나로 끝납니다](https://www.youtube.com/watch?v=-qNPPDEEExQ&t=0s) | Jay Choi | 인디해커 라이프 · 2026-09-22 | 15:56 | Q03 | 메타데이터 후보 |
| [클로드 코드, 코덱스 스킬 관리 전략 왕초보 가이드](https://www.youtube.com/watch?v=zeNQqd5Q5Lo&t=0s) | 편집자P · 2026-05-01 | 28:20 | Q04 | 자막 수집만 |
| [코덱스 1시간 마스터 · 바이브코딩 완전 초보자용](https://www.youtube.com/watch?v=zmpXdQmLeYA&t=0s) | 코드깎는노인 · 2026-10-29 | 68:49 | Q04 | 메타데이터 후보 |
| [Codex 마스터 클래스 1시간 편집본 · 하네스 설계부터 서비스 배포까지](https://www.youtube.com/watch?v=wScdyoQjj8E&t=0s) | 개발동생 · 2026-05-17 | 51:43 | Q04 | 메타데이터 후보 |
| [PPT 만들기 이제 맡기세요 · 교사용 코덱스 활용법](https://www.youtube.com/watch?v=L2V5VbzX-kc&t=0s) | 주니쌤 TV · 2026-05-10 | 18:31 | Q05 | 전체 자막 검토 |
| [선생님을 위한 코덱스 입문: 프로젝트부터 스킬과 자동화까지 [기본편]](https://www.youtube.com/watch?v=ZLj3RWheCdI&t=0s) | 주니쌤 TV · 2026-05-31 | 16:36 | Q05 | 전체 자막 검토 |
| [[5분요약본] 코덱스로 평생 공짜 영어 과외 선생님 만들기](https://www.youtube.com/watch?v=8_5k1_8q3H4&t=0s) | 프롬프트 시네마 · 2026-10-10 | 05:43 | Q05 | 메타데이터 후보 |
| [AI 좀 쓰는 사람이 코덱스 알려드림 · Codex 왕초보 가이드 2026](https://www.youtube.com/watch?v=p4QV5ebJDlA&t=0s) | 윤자동 · 2026-09-14 | 37:18 | Q05 | 메타데이터 후보 |
| [강사님들을 위한 chatGPT 노하우 공유하기 (work 사용법 포함) -강릉 codex 연구회-](https://www.youtube.com/watch?v=hxOgDgcDXAc&t=0s) | 여기클릭 · 2026-08-10 | 32:26 | Q05 | 메타데이터 후보 |
| [OpenAI Codex in 7 Minutes](https://www.youtube.com/watch?v=2OnmwXm6N4U&t=0s) | Developers Digest · 2026-06-14 | 06:52 | Q06 | 메타데이터 후보 |
| [Automate tasks with the Codex app](https://www.youtube.com/watch?v=xHnlzAPD9QI&t=0s) | OpenAI · 2026-02-03 | 04:35 | Q06, Q08, Q10, Q11 | 전체 자막 검토 |
| [How to Use OpenAI Codex (Step-by-Step Tutorial)](https://www.youtube.com/watch?v=7XzjQa8z0uc&t=0s) | Kevin Stratvert · 2026-10-08 | 17:11 | Q06, Q09, Q12 | 메타데이터 후보 |
| [Introducing the Codex app](https://www.youtube.com/watch?v=HFM3se4lNiw&t=0s) | OpenAI · 2026-02-02 | 04:21 | Q06, Q10 | 메타데이터 후보 |
| [The OpenAI Codex Workflow That Actually Works](https://www.youtube.com/watch?v=hnRBaHMK_fM&t=0s) | Jean Lee · 2026-08-26 | 08:48 | Q06 | 메타데이터 후보 |
| [Codex Tutorial: Build Your First AI Agent Delegation Loop](https://www.youtube.com/watch?v=xqGCbEDbny8&t=0s) | AI News & Strategy Daily | Nate B Jones · 2026-06-12 | 19:36 | Q07 | 메타데이터 후보 |
| [How I Built a Personal Assistant Using ChatGPT-6 Astra (AI Agents)](https://www.youtube.com/watch?v=5jD-0r59W8o&t=0s) | Zinho Automates · 2026-10-05 | 13:30 | Q07 | 메타데이터 후보 |
| [Personal Agents, Clearly Explained](https://www.youtube.com/watch?v=HdI_aYzgJIg&t=0s) | Jeff Su · 2026-10-13 | 15:20 | Q07 | 메타데이터 후보 |
| [I Tested OpenAI's New Personal Assistant Agent: DOTS](https://www.youtube.com/watch?v=V_1Vn2WfpEY&t=0s) | Futurepedia · 2026-09-29 | 11:03 | Q07 | 메타데이터 후보 |
| [AI Assistant in Codex - Building a Personal AI Command Center with Codex](https://www.youtube.com/watch?v=Y6T4oA89KxQ&t=0s) | Artin Ion · 2026-06-22 | 08:23 | Q07 | 메타데이터 후보 |
| [Building a Codex Skill for Box: Adding Context, Guardrails, and Workflows](https://www.youtube.com/watch?v=Q3L-5KXX2SE&t=0s) | Box · 2026-03-20 | 05:50 | Q08 | 전체 자막 검토 |
| [Codex Skills Tutorial: Stop Repeating Prompts use BEST SKILLS.md](https://www.youtube.com/watch?v=d3Ydt6LyGeY&t=0s) | proflead · 2026-01-12 | 08:04 | Q08, Q12 | 메타데이터 후보 |
| [Codex: Record & Replay in 9 Minutes](https://www.youtube.com/watch?v=7f4n6h1gzdA&t=0s) | Developers Digest · 2026-06-19 | 09:09 | Q08 | 메타데이터 후보 |
| [Automate Finance Ops with Codex 5.3 - Skills and Automation Deep Dive](https://www.youtube.com/watch?v=bWTcFpdsRMA&t=0s) | AIAgent Art · 2026-02-12 | 08:00 | Q08 | 메타데이터 후보 |
| [OpenAI Codex Tutorial #6 - Using the AGENTS.md file](https://www.youtube.com/watch?v=NlNuoH5PPl4&t=0s) | Net Ninja · 2025-10-04 | 04:44 | Q09 | 전체 자막 검토 |
| [CLAUDE.md, AGENTS.md and SKILL.md Explained for Beginners](https://www.youtube.com/watch?v=hCL0sWxWJKw&t=0s) | AI School 101 · 2026-09-27 | 04:06 | Q09 | 메타데이터 후보 |
| [AGENTS.md Explained: One File to Rule All Agents](https://www.youtube.com/watch?v=TC7dK0gwgg0&t=0s) | proflead · 2025-08-20 | 03:09 | Q09 | 메타데이터 후보 |
| [How I Write My AGENTS.md Files  - Best Practices](https://www.youtube.com/watch?v=6w88NVf2_lY&t=0s) | NeuralNine · 2026-01-19 | 14:46 | Q09 | 메타데이터 후보 |
| [How PMs use the Codex app](https://www.youtube.com/watch?v=6OiE0jIY93c&t=0s) | OpenAI · 2026-02-09 | 02:20 | Q10 | 전체 자막 검토 |
| [The Ultimate Codex Tutorial: How To Use Codex For Beginners 2026](https://www.youtube.com/watch?v=0TitiOk7hbI&t=0s) | Charlie Chang · 2026-05-24 | 13:50 | Q10 | 메타데이터 후보 |
| [Ultimate Guide To ChatGPT Codex for Everyday People](https://www.youtube.com/watch?v=BU3llOqYy8k&t=0s) | Skill Leap AI · 2026-06-22 | 24:23 | Q10, Q11 | 메타데이터 후보 |
| [Full Codex Tutorial: Beginner to Advanced](https://www.youtube.com/watch?v=Cuw0pBjZUOM&t=0s) | Futurepedia · 2026-06-30 | 22:06 | Q11 | 메타데이터 후보 |
| [Claude Cowork Can NOW Automate Your Excel! (Full Walkthrough)](https://www.youtube.com/watch?v=rqte_LEu2Y8&t=0s) | Ryan & Matt Data Science · 2026-03-19 | 31:08 | Q11 | 메타데이터 후보 |
| [Excel’s New AI Agent Does Your Job For You](https://www.youtube.com/watch?v=WqVrzzVSIcA&t=0s) | Excel Campus - Jon · 2025-09-29 | 10:35 | Q11 | 메타데이터 후보 |
| [Codex skills: the 5-minute beginner guide](https://www.youtube.com/watch?v=utODI3bPWw4&t=0s) | No Code MBA · 2026-07-31 | 05:07 | Q12 | 전체 자막 검토 |
| [Codex Skills Explained: Install Curated Skills and Build Custom Skills !](https://www.youtube.com/watch?v=8-ACHnMIA90&t=0s) | TechyTacos · 2026-06-14 | 12:00 | Q12 | 메타데이터 후보 |
| [Master These 7 Codex Skills to Build Your First App in Minutes](https://www.youtube.com/watch?v=cTiP900ghk0&t=0s) | Mikey No Code · 2026-09-11 | 31:07 | Q12 | 메타데이터 후보 |
