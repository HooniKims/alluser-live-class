# 현재 기능 대조표

확인일: 2026-10-28 KST. 공식 페이지 본문을 열어 확인했다. 아래의 **공식 확인**은 제품 기능의 문서 확인이며, 참가자 계정에서 직접 실행했다는 뜻은 아니다. 메뉴 언어·요금제·학교 관리자 설정·앱 버전에 따라 화면이 다를 수 있다. 검색 결과 요약보다 실제 열린 문서를 우선했다.

| 영상에서 쓰는 이름 | 현재 공식 문서 판정 | 수업에서 쓸 안내 | 근거 |
|---|---|---|---|
| ChatGPT agent / 에이전트 모드, `/agent` | **구형 진입 경로**. agent 문서 첫머리가 종료 및 Work 이용을 안내한다. 같은 문서 하단에는 예전 메뉴·요금 설명이 남아 있어 충돌한다. | 과거 영상의 절차를 그대로 재현하지 않는다. Work에서 동일한 업무 목표를 요청한다. | [agent](https://help.openai.com/en/articles/11752874-chatgpt-agent) |
| ChatGPT Work | **공식 확인·조건부 이용**. 데스크톱 ChatGPT 선택 후 Chat/Work 전환, 웹·모바일의 클라우드 Work를 안내한다. 로컬 폴더 작업은 데스크톱 접근 권한이 필요하다. | 추천 실습은 복사한 텍스트나 파일 1개를 입력한다. 폴더 연결은 필수로 하지 않는다. 무료 계정에 Work가 있다고 약속하지 않는다. | [Work and Codex](https://help.openai.com/en/articles/20001275-chatgpt-work-and-codex), [Use ChatGPT](https://learn.chatgpt.com/docs/use-chatgpt) |
| Projects / 프로젝트 | **공식 확인**. 관련 대화·자료·지침을 모으는 공간. 프로젝트별 지침을 지원한다. | New project/새 프로젝트 → 자료와 지침 → 그 안에서 새 대화. 로컬 폴더 프로젝트와 업로드 자료 프로젝트를 구분한다. | [Projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) |
| Tasks / 일정 예약 / 예약됨 | **공식 확인·계정 조건**. 현재 안내는 Scheduled. 프로젝트에서 만든 예약 작업도 업로드 파일·프로젝트 파일에 접근할 수 없다. | 본문에 가상 일정 자체를 넣는다. 저장된 시간대·반복 주기·알림·일시정지를 확인한다. 데스크톱에 없으면 앱 전용 수업에서는 대체 카드로 전환한다. | [Scheduled tasks](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) |
| GPT-4o with scheduled tasks | **옛 모델 선택 메뉴**. 최신 Scheduled 안내의 진입 경로와 다르다. | 2025년 Tasks 영상의 모델 선택 화면은 역사적 자료로만 쓴다. | [Scheduled tasks](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) |
| GPTs / Create GPT | **현재 신규 제작 추천 제외**. 열린 문서는 개인 Free·Go·Plus·Pro 계정의 신규 생성·게시 불가를 명시한다. 기존 GPT 이용·편집 및 관리형 워크스페이스는 별도 조건이다. 모바일은 제작 미지원. | “나만의 GPT 만들기”를 초보 공통 실습으로 넣지 않는다. 프로젝트 지침으로 대체한다. 검색에 남아 있는 예전 생성 가능 설명을 채택하지 않았다. | [Creating and editing GPTs](https://help.openai.com/en/articles/8554397-creating-and-editing-gpts) |
| Connectors / 커넥터 | **연결 기능 공식 확인·메뉴 변경**. 현재 안내는 Settings → Plugins, 설치 및 필요한 계정 인증. `@` 또는 `+`로 호출한다. | Google Drive 연결은 선택 시연. 미리 승인한 가상 자료 전용 계정만 사용한다. 설치와 자료 접근 권한은 별개다. | [Connected apps](https://help.openai.com/en/articles/11487775-connected-apps-in-chatgpt) |
| 파일 분석 / Advanced Data Analysis | **공식 확인**. CSV·스프레드시트 등을 분석하고 표·차트를 만들 수 있다. 형식·한도는 계정 조건을 따른다. | 숫자가 들어 있는 화면 사진 대신 CSV 1개를 준비한다. 결측·중복 처리와 분모를 함께 검토한다. | [Data analysis](https://help.openai.com/en/articles/8437071-data-analysis-with-chatgpt) |
| Canvas / 캔버스 | **문서 편집 기능은 공식 언급 확인, 현재 세부 진입 메뉴·모델별 지원은 미확인**. Projects 문서에서 Canvas 이용을 언급하지만 기존 전용 도움말(9930697)은 두 URL 모두 404였다. | `+ → More → Canvas`를 현재 공통 경로라고 쓰지 않는다. 최우선 실습에서는 제외하고 Work 문서 미리보기 또는 일반 대화 결과로 대체한다. Canvas LMS·Canva·미리캔버스와 다른 제품이다. | [Projects의 도구 목록](https://help.openai.com/en/articles/10169521-projects-in-chatgpt), [실패한 전용 도움말](https://help.openai.com/en/articles/9930697) |
| Deep research | **공식 확인**. 조사 계획, 지정 사이트, 출처가 있는 보고서를 지원한다. | 10~15분 수업은 사이트 2개 검색으로 범위를 줄인다. 심층 리서치는 추가 과제로 둔다. | [Deep research](https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt) |
| Skills / 스킬 | **공식 확인**. Work에서 `@skill-creator`, 데스크톱의 Skills 목록을 공식 안내한다. 독립 스킬과 플러그인 배포 범위는 다르다. | 기존 29~32장과 중복되므로 새 추천 카드로 넣지 않는다. 프로젝트 지침을 스킬과 같은 것으로 설명하지 않는다. | [Build skills](https://learn.chatgpt.com/docs/build-skills) |
| Plan mode의 특정 버튼, `/side`, `/fork`, 영상의 단축키 | **이번 조사에서 현재 세부 UI 미확인** | 기능 메뉴를 요구하지 않고 “계획 3줄을 먼저 보여 줘”처럼 자연어 지시로 대체한다. | 영상 내용과 현재 문서의 확인 범위를 분리 |
| Sites, 영상의 공유 버튼·대시보드 예약 갱신 | **사이트 제작 기능 공식 확인, 영상과 동일한 전체 조합은 미검증** | 교내 자료를 공개하는 시연은 추천에서 제외. 별도 앱 연결·게시가 필요한 사례는 참고 후보로 남긴다. | [Creating and using Sites](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites) |

## 실습 대상 환경

주 대상은 최신 **ChatGPT 데스크톱 앱**을 쓰는 교사다. 참가자는 코딩·터미널·외부 자동화 도구를 사용하지 않는다. 조사자가 후보 수집에 쓴 yt-dlp·Python은 참가자 실습 도구가 아니다.

- 공통 카드 A·B는 Work가 있으면 Work에서 수행한다. 없으면 Chat의 텍스트·파일 기능으로 축소 가능하되, 같은 에이전트 기능을 체험했다고 표시하지 않는다.
- 카드 C는 프로젝트 생성 메뉴가 있는 계정에서 진행한다. 없으면 지침과 자료를 같은 대화에 붙이는 대체 활동을 한다.
- 카드 D는 Scheduled와 해당 시간 예약이 가능한 계정에서만 추천한다. 정확한 시각은 적격 유료 계정 조건이고, 무료 일정은 시간대 창이 사용될 수 있다. 알림 도착은 수업 종료 이후 확인해도 된다.
- 카드 E는 Work 또는 검색 가능한 Chat에서 진행한다. 로그인을 요구하는 사이트는 쓰지 않는다.
- 요금제 가격·한도·모델명을 암기시키지 않는다. 강의 직전 사용하는 계정에서 메뉴와 남은 사용량을 확인한다.
