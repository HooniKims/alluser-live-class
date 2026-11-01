# Iteration 3 수집기 기록

2026-11-01 KST. 모든 대표 검사는 기존 ego TaskSpace 2의 p1·p3에서 실행했다. p2는 사용하지 않았다. 이 문서는 수집기 준비 검사 기록이며, 진행 중인 전체 iteration 3의 점수·통과 판정을 대신하지 않는다.

## 실제 실행 근거

| 기록 | 실제 결과 |
| --- | --- |
| `representative-probe.json` | host 1366 밝음 1·29장, 24장 8.7초 placeholder, student 390 어두움 33장 총 4상태의 clipping·contrast·occlusion 0 |
| `extra-probe.json` | pseudo 외부 잘림 음성 대조 통과. opacity 음성 대조 1건 실패와 camera 복원 후 안정화 timeout 기록 보존 |
| `extra-probe-v2.json` | pseudo·opacity·camera 음성 대조 3건 통과. instruction 중간 상태 통과 후 log 대상 선택 불일치로 timeout |
| `module-probe.json` | 55 checks 중 53 통과. 중간 샷 6·모달 4·개념 확장 6상태, GSAP, 참가자 재생·일시정지 동기화 통과. host 1×·2× 관측값 0으로 2건 실패 기록 보존 |
| `final-probe.json` | pseudo·opacity·shell 가림·camera 음성 대조 4건 통과·복원. 이어진 GSAP 대기 timeout 기록 보존 |
| `interaction-final-probe.json` | 명시적 foreground만으로 GSAP 대기 timeout이 해결되지 않은 기록 보존 |
| `rendered-probe.json` | 최종 실제 렌더 프레임 관측으로 GSAP·재생·모바일 shell 총 23 checks 모두 통과, fatal 없음 |

최종 재생률은 host 1.000×·2.002×, participant 1.993×였다. 정지 위치는 양쪽 모두 7.225초로 일치했다. 모바일 shell 4상태는 실제 확장·스크롤 도달성·닫기까지 통과했다. 모든 테스트 모듈은 `node --check`를 통과했다.

## 초기 수집기 문제와 해결

- 내부 `overflow:auto`를 만나면 잘림 검사를 중단하던 부분을 수정했다. 스크롤 영역 안에서 현재 보이는 텍스트 교집합을 외부 조상까지 전달한다. 실제 `.demo-viewport` 높이를 줄인 음성 대조에서 `::before` placeholder 잘림이 검출됐다.
- opacity 음성 대조는 버튼의 180ms transition이 진행 중일 때 값을 읽었다. transition 없이 지속 opacity 0.1을 확정한 뒤 측정하도록 바꿨으며 낮은 대비를 검출했다. 변경 속성은 개별 CSSOM 값과 priority로 복원한다.
- camera 너비 1px 주입은 8초 이내 명시적 불일치 오류를 냈다. 복원 또한 개별 CSSOM 속성으로 수행하고 정상 크기·커서 정합성을 다시 확인한다.
- log 단계의 `dataset.target`은 여러 가시 로그 줄을 선택한다. renderer는 마지막 줄을 가리키지만 새 oracle이 첫 줄을 골라 253px 차이를 보고했다. 두 측정기를 마지막 가시 줄로 맞춘 뒤 동일 상태에서 거리 0, 안정화 약 69ms와 텍스트 감사 0을 확인했다.
- 긴 `waitForFunction`·비동기 evaluate 중 RAF/repaint가 밀리는 현상이 있었다. timeout 직후 독립 조회에서는 GSAP final과 opacity 1이 확인됐고, 고정 시간창에서 host 위치가 갱신되지 않는 동안 참가자 렌더는 진행됐다. 공통 stable 진입 시 탭 활성화를 보장하고, GSAP 완료와 live rate는 실제 CDP JPEG 렌더 프레임에서 관측하도록 바꿨다. 애니메이션 시계·위치·허용치는 강제로 변경하지 않았다.

## 보존·정리

실패 JSON을 포함한 위 7개 결과 파일은 모두 보존한다. 최종 렌더 관측의 `rendered-probe.mjs`와 네 음성 대조를 실행한 `final-probe.mjs`를 유지한다. `tests/ego/probe-iter3.mjs`는 일회성 준비 검사였고 그 결과는 `representative-probe.json`에 남겼다. 해당 스크립트를 포함해 중복 초기 실행 스크립트 5개는 제거했다. 정식 재현 경로는 `tests/ego/suite.mjs`와 `npm run test:ui -- --space 2 --iter N`이다.

일회성 probe는 기존 수업·탭 상태를 전제로 하므로 무작정 재실행하지 않는다. 대표 검사만 통과한 상태이며, 전체 검증의 최종 판단은 정식 실행이 완료한 `manifest.json`과 독립 시각 검토를 함께 사용한다.

## 정식 실행의 첫 수집기 중단과 수정

첫 정식 iteration 3 실행은 기본 23개·실습 패널 8개를 기록한 뒤 24장 reduced result에서 중단됐다. 결과와 로그를 `collector-attempt-1-manifest.json`, `collector-attempt-1-ui.log`로 보존했다. 23장만 담긴 부분 접촉 시트는 삭제했으며, 전수 검사를 완료한 이미지로 취급하지 않는다.

원인은 `prefers-reduced-motion: reduce`에서 CSS가 `display:none`으로 숨긴 `.demo-cursor`의 SVG CTM을 새 oracle이 실제 좌표로 계산한 것이다. 이때 camera 크기는 일치했지만 무의미한 커서 거리 357.6px가 안정화를 막았다. 화면 정책과 좌표 검사를 분리했다.

- 모든 모드: camera와 viewport 크기 일치 필수.
- reduced: 커서 숨김과 파동 opacity 0 필수. 숨긴 SVG의 좌표는 계산하지 않음.
- normal: 커서 표시 필수. 보이는 커서와 실제 대상·파동 중심 정렬 검사 유지.

`result-cursor-probe.json` 및 같은 이름의 `.mjs`에 분리 재검증을 남겼다. 24·32장 × reduced·normal × host 1366·student 390의 8상태 모두 텍스트 감사와 camera 정책을 통과했다. reduced의 커서는 숨겨졌고, normal의 커서 거리·파동 오차는 모두 0이었다. reduced에서 커서를 강제로 표시하는 음성 대조도 `cursorPolicyReady:false`로 실패를 검출한 뒤 복원에 성공했다. 총 9/9 통과이며, 이후 정식 전체 실행의 판정은 새 manifest에 맡긴다.

## 두 번째 정식 수집기 중단과 실제 렌더 관측

두 번째 실행은 기본 666개·실습 패널 1170개를 결함 없이 기록했다. 커서 5개 뒤 send 단계에서 1366×900 → 1379×860 크기 변경 직후 거리가 29.006px로 남아 중단됐다. `collector-attempt-2-manifest.json`, `collector-attempt-2-ui.log`를 보존하고 해당 실행의 접촉 시트는 삭제했다.

`resize-frame-probe.json`은 두 시연의 전체 8개 클릭 시점 × 1×·2× × 높이 900·860 × host 큰 화면/밝음·student 작은 화면/어두움의 64상태를 비교했다. 정확히 실패했던 practice1 30.7초 send에서 **실제 렌더 전 29.006px → JPEG 프레임 관측 후 0px**가 재현됐다. 총 4개 상태에서 렌더 전 좌표가 남았지만 실제 렌더 후 모두 0이었다. camera 크기·커서·파동·텍스트 잘림은 64/64 통과했다. 제품 코드를 바꾸지 않고 실제 paint 뒤 정상 좌표가 확인되므로 이 중단은 ResizeObserver/paint 반영 전에 측정한 수집기 시점 문제로 판단했다.

64개 전체 body 감사 중 1건은 “선생님이 넘겼어요” toast의 fade 도중 opacity 0.554를 지속 대비로 계산한 실패였다. 그 기록도 수정하지 않았다. 공통 `settlePage`가 보이는 시연의 실제 JPEG 렌더 프레임을 먼저 확인하고, 유한 CSS·WAAPI 전환이 있으면 실제 프레임을 관측하며 완료를 기다리도록 보정했다. 8초 전체 기한과 기하·대비 허용치, 검사 범위는 유지한다. 캡처 이미지는 저장하지 않으며 위치·시간을 강제로 진행하지 않는다.

`finite-paint-probe.json`은 실제 toast 전환 중간 상태 3회에서 전환 종료 후 대비를 확인하고 같은 2× 모바일 folder resize를 다시 검사했다. 이 6개 체크와 기존 pseudo·지속 opacity·shell 가림·camera 불일치 음성 대조 4개가 **10/10 통과**했다. 문법 검사도 통과했다. 이번 수정은 관측 시점 보정이며 제품 소스는 그대로다. 두 추가 probe의 `.mjs`·JSON은 독립 재현 근거로 유지한다.

## 정식 실행 완료 후 색상·활성 상태 추가 검사

세 번째 정식 실행은 exit 0으로 끝났다. 기본 666·실습 패널 1170·커서 576·중간 샷 54·상호작용 57·모달 4·shell 4·scroll 기록 144, 총 1005 checks에서 실패 0이었다. 이 결과는 기존 범위의 결과로 그대로 보존한다.

이어 정적 검토에서 숫자 regex 색 파서가 `color(srgb 0..1)`을 `rgb(0..255)`로 처리하는 문제가 확인됐다. computed 색은 브라우저 Canvas의 sRGB 픽셀로 변환하도록 고쳤다. 색상 문자열 캐시는 opacity 합성으로 원본 alpha가 변하지 않게 복사하여 사용한다. `color-controls.mjs`의 5개 fixture/6 assertions가 모두 통과했다. 실제 `color-mix()` 직렬화와 normalized sRGB를 관측했고, 저대비 sRGB는 1.61, alpha 음성 대조는 4.00으로 올바르게 실패를 검출했다.

`active-state-probe.json`은 별도 가상 수업에서 실제 도움 요청 전송·강사 알림/통계/펼친 내용·해결 동기화와 UI 1분 타이머 시작·실제 초 감소·정지를 검사했다. 1366·390px × 밝음·어두움 × 강사·참가자의 도움 8개와 urgent 타이머 8개를 수집했다.

- 추가 assertions 총 66개 = 색상 6개 + 활성 상태/동작 60개. 63개 통과, 3개 실패.
- 활성 layout 16개 = 도움 8/8 통과 + 타이머 5/8 통과.
- 실제 제품 결함: 밝은 urgent 상태의 14px “실습 타이머” 문자 대비 **4.37**. host 1366, student 1366, host 390에서 동일하게 확인됐다.
- computed 배경은 `color(srgb 0.920588 0.903529 0.878235)`이며 실제 sRGB 픽셀은 `(235,230,224)`. 글자는 `(104,107,99)`, opacity는 1이었다. parser 오탐이나 전환 중간 상태가 아니다.

제품 CSS는 바꾸지 않았다. 실제 문제 장면은 `problem-urgent-light.jpg` JPEG 품질 80에 보존하며 측정값은 `active-state-probe.json`의 `problemCapture`에 저장한다. 캡처 후 타이머는 정지했다. 새 색상·활성 상태 검사는 다음 정식 suite에 연결했다. 기존 1005개에 추가 66개를 더한 1071 checks가 예상되며, 실제 건수는 최종 manifest가 기준이다. 기존 정식 통과 결과로 추가 검사의 실제 결함 3건을 덮지 않는다.
