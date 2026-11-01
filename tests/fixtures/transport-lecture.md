# Transport fixture 1

text
---
# Transport fixture 2

text
---

# 매일 쓰는 그 창, 안에서는

```note:
04–06, 2분
바로 답하는 대화와 도구·확인을 반복하는 일을 비교해요. ChatGPT와 Claude 모두 필요할 때 에이전트처럼 일해요.
```

:::everyday
id: intro-everyday
ask: 에이전트가 뭐야?
answer: 목표를 받아 도구를 쓰고 확인하며 일을 끝내는 AI예요.
task: 이번 주 날씨 보고 체험학습 날짜 골라 줘
result: 비 예보와 야외 활동 조건을 대조한 뒤 날짜를 제안해요.
caption: 우리는 이미 에이전트를 쓰고 있어요
:::
---

# 우리만의 에이전트

```note:
06–08, 2분
같은 AI에 지침·스킬·연결·권한을 붙여 우리 업무에 맞게 세팅해요. 새 AI를 학습시키는 일이 아니에요. 3부에서 직접 해 봐요.
```

:::personalize
id: intro-personalize
지침 | AGENTS.md · 계속 지킬 기준
스킬 | 반복 업무 매뉴얼
연결 | 읽을 자료가 든 업무 폴더
권한 | 어디까지 맡길지
caption: AI를 새로 만들거나 학습시키는 게 아니에요.
sub: 같은 AI를 우리 일에 맞게 세팅하는 거예요.
next: 오늘 실습에서 직접 해 봐요 → 3부
:::
---
# Transport fixture 5

text
---
# Transport fixture 6

text
---
# Transport fixture 7

text
---
# Transport fixture 8

text
---

# 에이전트를 분해해 보면

```note:
15–18, 3분
[분해] 버튼을 누르면 부품이 떨어져 나옵니다. 부품을 하나씩 눌러 설명하세요. "모델만 있으면 챗봇, 손과 책상과 반복이 붙으면 에이전트"가 요점입니다. 자료를 누르면 폴더를 일하는 책상에 비유해요. 폴더 이름을 말하는 것과 실제로 연결하는 건 달라요. 읽을 수 있는 파일을 확인한 뒤 맡깁니다.
```

:::anatomy
모델 | 생각하는 머리 | 글을 읽고 다음에 할 일을 정해요
도구 | 일하는 손 | 파일 열기, 웹 검색, 문서 만들기
자료 | 일하는 책상 | 연결한 폴더·파일·웹페이지
지침 | 업무 매뉴얼 | 계속 지킬 AGENTS.md · 업무별 스킬
반복 | 일하는 습관 | 해 보고 확인한 뒤 다시 해요
권한 | 울타리 | 허용된 파일·행동 범위를 확인해요
:::
---
# Transport fixture 10

text
---
# Transport fixture 11

text
---
# Transport fixture 12

text
---
# Transport fixture 13

text
---
# Transport fixture 14

text
---
# Transport fixture 15

text
---
# Transport fixture 16

text
---
# Transport fixture 17

text
---
# Transport fixture 18

text
---
# Transport fixture 19

text
---
# Transport fixture 20

text
---
# Transport fixture 21

text
---
# Transport fixture 22

text
---
# Transport fixture 23

text
---

# 실습 1 미리 보기

```note:
53–55, 2분
2분: 설명용 재현임을 밝히고 1회 재생, 마지막 파일과 근거를 함께 확인합니다. 실제 앱 메뉴 위치는 수업 전 리허설해요. 클릭 위치보다 폴더·지침·결과를 확인하는 순서를 익히게 해요.
```

:::assembly
:::

:::demo
id: practice1
skill: meeting-actions
outputs: actions.csv | questions.md | change-log.md
report: 설명용 예시 · 도서 목록 11/8 · 인쇄 부족 18부 · 담당 미정
shot: Codex 열기 | ChatGPT 앱에서 Codex 새 대화를 시작해요
shot: 폴더 열기 | 압축 푼 연수_회의록_에이전트 업무 폴더를 열어요
shot: 지침 확인 | AGENTS.md의 기준과 적용 경로를 확인해요
shot: 지시문 입력 | 회의록과 변경 공지로 할 일표를 부탁해요
shot: 보내기 | 계획과 읽을 자료부터 확인해요
shot: 진행 기록 | 최신 공지·미정 담당·부족 수량을 대조해요
shot: 결과 | outputs의 파일 세 개를 직접 열어요
prompt: inputs의 회의록과 변경 공지로 할 일·담당·기한·근거 표를 만들어 줘. 미정은 질문으로 남겨 줘.
:::
---
# Transport fixture 25

text
---
# Transport fixture 26

text
---
# Transport fixture 27

text
---
# Transport fixture 28

text
---
# Transport fixture 29

text
---
# Transport fixture 30

text
---
# Transport fixture 31

text
---

# 같은 스킬, 새 자료로 다시

```note:
97–98, 1분
30장에서 참가자가 직접 실행한 재사용 결과를 1분 동안 시연과 대조해요. A는 새 입력에서 부족 15부인지 확인해요. B는 next-survey.csv로 4응답·유효 3·평균 4를 확인해요. 시간이 걸리면 실행 상태를 확인하고 다음 주 미완료 항목으로 남기며 완료라고 하지 않습니다.
```

:::reuse
:::

:::demo
id: practice3b
skill: meeting-actions
outputs: outputs/next/actions.csv | outputs/next/questions.md | outputs/next/change-log.md
report: 설명용 예시 · 새 자료의 인쇄 부족 15부 · 담당은 미정
shot: 새 대화 | Codex에서 같은 업무 폴더의 새 대화를 열어요
shot: 폴더 확인 | 연수_회의록_에이전트 안의 next-meeting.txt를 확인해요
shot: 스킬 호출 | meeting-actions의 이름과 경로를 알려 줘요
shot: 한 줄 입력 | 새 자료를 처리해 달라고 부탁해요
shot: 진행 기록 | 새 숫자와 근거를 읽는지 봐요
shot: 결과 | 부족 18부가 아닌 이번 부족 15부인지 검산해요
prompt: meeting-actions 스킬을 사용해 next-meeting.txt를 처리하고 outputs/next에 저장해 줘. 읽은 스킬 경로도 알려 줘.
:::
---
# Transport fixture 33

text
---
# Transport fixture 34

text
---
# Transport fixture 35

text
---
# Transport fixture 36

text
---
# Transport fixture 37

text