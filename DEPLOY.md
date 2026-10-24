# 배포 안내 — 사용자가 직접 진행

이 프로젝트는 로컬 구현까지만 완료합니다. 아래 로그인·secret 등록·배포 명령은 자동 실행하지 않습니다.

## 먼저 준비하기

- Cloudflare 계정, 본인이 소유한 도메인, Node.js 22 이상을 준비합니다.
- 프로젝트 폴더에서 `npm ci`를 실행합니다.
- `npm run typecheck`가 통과하는지 확인합니다.
- 강사용으로 8~256자의 충분히 긴 비밀번호를 정합니다. 예제 테스트 비밀번호를 운영에 쓰지 마세요.
- DNS를 바꾸기 전에 기존 웹사이트·메일(MX)·TXT 레코드를 확인합니다. Cloudflare에 같은 레코드가 있어야 기존 서비스가 이어집니다.

## ① 네임서버 설정 — 이미 완료됨

`alluser.kr`의 Cloudflare 네임서버 설정은 이미 완료되었습니다. 네임서버를 다시 변경하지 않습니다.
이번 앱은 **`agent.alluser.kr`만** 사용합니다. 루트 `alluser.kr`과 `*` 와일드카드 레코드는 기존 홈서버용이므로 수정·삭제하지 않습니다.

## ② Cloudflare에 로그인

터미널을 열어 `live-class` 폴더에서 직접 실행합니다.

```sh
npx wrangler login
```

열리는 브라우저에서 본인의 Cloudflare 계정을 확인하고 인증합니다.

## ③ 강사 비밀번호를 secret으로 등록

```sh
npx wrangler secret put HOST_PASSWORD
```

입력 요청이 나오면 운영 비밀번호를 입력합니다. 입력한 글자가 화면에 표시되지 않을 수 있습니다.
아직 Worker가 없다는 안내와 새 Worker 생성 확인이 나오면 이름 `alluser-live-class`가 맞는지 확인합니다.
비밀번호를 `wrangler.jsonc`, `content/lecture.md`, 공개 파일에 쓰지 마세요. 로컬 `.dev.vars`는 자동으로 운영에 등록되지 않습니다.

## ④ 배포

`wrangler.jsonc`에는 다음 커스텀 도메인이 활성화되어 있습니다.

```json
"routes": [{ "pattern": "agent.alluser.kr", "custom_domain": true }]
```

기존 루트·와일드카드 DNS를 바꾸지 않고 이 서브도메인 설정으로 배포합니다.

```sh
npx wrangler deploy
```

Static Assets와 Worker, Durable Object 바인딩·마이그레이션이 함께 적용됩니다.
기존 DNS 레코드 충돌 안내가 나오면 `agent`의 충돌 레코드만 확인합니다. 루트·와일드카드를 임의로 삭제하지 않습니다.

## ⑤ 커스텀 도메인 연결 확인

1. Cloudflare 대시보드의 **Workers & Pages → alluser-live-class → 설정 → 도메인 및 경로**를 확인합니다.
2. `https://agent.alluser.kr/`에서 참가자 입장 화면이 뜨는지 확인합니다.
3. `https://agent.alluser.kr/host`에서 운영 비밀번호로 로그인합니다.
4. 새 수업을 만들고, 다른 기기 또는 탭 2개로 참여합니다.
5. 슬라이드 이동, 완료/도움 필요, 끊김 후 재연결, 종료를 한 번씩 확인합니다.

배포 뒤 `/samples/S1`과 `/samples/S1.txt`를 비로그인 상태에서 열어 보세요. 프롬프트의 자료 주소는 현재 접속한 origin을 사용하므로 운영에서는 `https://agent.alluser.kr/samples/S1`로 복사됩니다. `/samples/S9`와 TXT는 강사 로그인 없이 접근할 수 없어야 합니다.

## 운영 시 알아둘 점

- 브라우저 참가자는 HTTPS/WSS를 사용합니다. 학교 네트워크가 WebSocket을 차단하는지 실제 환경에서 확인하세요.
- 수업 코드는 참여를 위한 공유 코드입니다. 코드를 아는 사람이 참가할 수 있으므로 수업 참여자에게만 안내하세요.
- 강사 비밀번호를 아는 사람은 기존 수업을 이어 할 수 있습니다. 변경하면 이전 서명 세션도 무효화됩니다.
- 이름 외에 학생 정보·학부모 정보 등을 입력하지 않도록 안내합니다. 별명 사용을 권장합니다.
- 이 앱 자체에 외부 분석·추적 서비스는 없습니다. Cloudflare 플랫폼의 기본 접근 로그·운영 정책은 별도입니다.
- 운영 로그인 공격 방어가 필요하면 Cloudflare WAF/Rate Limiting으로 `/api/login` 요청 횟수를 제한하세요.
- 비용과 사용량은 Cloudflare 대시보드에서 확인하세요. 300명 정원은 앱 제한이며 실제 동시 접속 성능은 운영 환경에서 추가 확인해야 합니다.
- 이 MVP는 단일 공용 강사 비밀번호 방식입니다. 기관별 계정, 강사별 수업 소유권, 결제 기능은 포함하지 않습니다.
