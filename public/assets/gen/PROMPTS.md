# 19차 강의 전용 생성 이미지

생성일: 2026-11-01 KST. Codex 내장 `image_gen` 도구로 각 자산을 별도 생성했습니다. 원본 PNG는 Codex 생성 디렉터리에 보존하고, 이 폴더에는 `cwebp -q 80 -resize 1200 0`으로 변환한 배포용 WebP만 둡니다. 일러스트는 창작물이며 실제 앱 화면·실제 학생·학교 문서가 아닙니다.

공통 스타일: 청록·코랄·크림 색, 종이 모형과 부드러운 빛. 실제 인물 얼굴, 기존 캐릭터·로고·밈을 사용하지 않았습니다. 한글·영문 글자·숫자는 이미지에 넣지 않았으며, 설명과 비유는 접근 가능한 HTML 캡션으로 제공됩니다. 체크·화살표·물음표 등 개념 기호만 사용합니다.

## 파일과 용도

| 파일 | 용도 |
|---|---|
| `agent-studio.webp` | 표지와 각 부 표지: 업무 폴더에 지침·절차·검토한 결과를 조립하는 예고. |
| `new-colleague.webp` | 지침 개념: 교무실 첫 출근에 어느 서류함을 써야 할지 묻는 신입. |
| `worn-manual.webp` | 스킬 개념: 손때 묻은 매뉴얼을 따라 검토 순서를 반복한다. |
| `approval-tray.webp` | 승인 범위: 보내기 전 결재판을 들고 사람의 판단을 기다린다. |
| `unchecked-notice.webp` | 검토: 게시물의 서로 다른 시각을 발견해 바로잡는 장면. 실제 문자는 HTML로 설명한다. |
| `changed-calendar.webp` | 최신 자료 우선: 새 달력의 변경일을 할 일표와 맞춰 보는 장면. |
| `reuse-kit.webp` | 재사용: 같은 절차책으로 새 자료를 처리해 새 체크 결과를 만들고, 예전 결과는 별도로 둔다. |

## 생성 프롬프트 (각각 독립 호출)

### agent-studio

```text
Use case: illustration-story. Original illustration for a Korean teacher workshop about creating a personal work agent. A handmade paper diorama photographed in soft studio light: tactile cut-paper surfaces, clean layered edges, warm cream background, deep teal main objects, restrained coral highlights, tiny muted mustard details. Whimsical but adult and respectful, consistent editorial illustration style. Wide landscape composition, full subject with generous margins. No text, no letters, no numerals, no logos, no real people, no existing characters or memes, no watermark. The picture must explain the metaphor without any written labels. Scene: a miniature teacher's work desk with a large open teal file folder as a small workshop. A cream instruction sheet, a coral tabbed manual, and several reviewed papers with simple checkmark symbols neatly assemble inside the folder. At the side a friendly abstract paper helper made from geometric stationery shapes offers a finished sheet to a teacher's hand. Convey the excitement of building a reliable small assistant from folder, instructions, and procedure.
```

### new-colleague

```text
Use case: illustration-story. Original illustration for a Korean teacher workshop about creating a personal work agent. A handmade paper diorama photographed in soft studio light: tactile cut-paper surfaces, clean layered edges, warm cream background, deep teal main objects, restrained coral highlights, tiny muted mustard details. Whimsical but adult and respectful, consistent editorial illustration style. Wide landscape composition, full subject with generous margins. No text, no letters, no numerals, no logos, no real people, no existing characters or memes, no watermark. The picture must explain the metaphor without any written labels. Scene: a friendly original geometric paper office helper on their first day in a school staff room, holding a blank cream document, looking thoughtfully puzzled between three unlabeled in-trays and a small school bell. One hand politely raised to ask where things go. Affectionate humor: a capable newcomer still needs context and instructions. Do not portray incompetence or ridicule.
```

### worn-manual

```text
Use case: illustration-story. Original illustration for a Korean teacher workshop about creating a personal work agent. A handmade paper diorama photographed in soft studio light: tactile cut-paper surfaces, clean layered edges, warm cream background, deep teal main objects, restrained coral highlights, tiny muted mustard details. Whimsical but adult and respectful, consistent editorial illustration style. Wide landscape composition, full subject with generous margins. No text, no letters, no numerals, no logos, no real people, no existing characters or memes, no watermark. The picture must explain the metaphor without any written labels. Scene: close view of a much-used teal school office manual with softened folded paper corners and coral page tabs, resting beside a teacher's pencil cup. Several blank work sheets pass in sequence through a simple desk organizer following the open manual's pictorial checklist (only shapes and checks). Convey a trusted repeatable procedure, not magic knowledge.
```

### approval-tray

```text
Use case: illustration-story. Original illustration for a Korean teacher workshop about creating a personal work agent. A handmade paper diorama photographed in soft studio light: tactile cut-paper surfaces, clean layered edges, warm cream background, deep teal main objects, restrained coral highlights, tiny muted mustard details. Whimsical but adult and respectful, consistent editorial illustration style. Wide landscape composition, full subject with generous margins. No text, no letters, no numerals, no logos, no real people, no existing characters or memes, no watermark. The picture must explain the metaphor without any written labels. Scene: a friendly geometric paper office helper politely holds a coral approval clipboard in both hands toward a teacher's hand poised with a teal stamp. An outgoing envelope rests still in the tray until the human decides. Respectful light humor about waiting for approval. No writing on clipboard, stamp or envelope.
```

### unchecked-notice

```text
Use case: illustration-story. Original illustration for a Korean teacher workshop about creating a personal work agent. A handmade paper diorama photographed in soft studio light: tactile cut-paper surfaces, clean layered edges, warm cream background, deep teal main objects, restrained coral highlights, tiny muted mustard details. Whimsical but adult and respectful, consistent editorial illustration style. Wide landscape composition, full subject with generous margins. No text, no letters, no numerals, no logos, no real people, no existing characters or memes, no watermark. The picture must explain the metaphor without any written labels. Scene: miniature school classroom bulletin board with one crooked cream announcement sheet showing a pictorial calendar tile and mismatched colored clock icons; a teacher's hand with a coral pencil notices the inconsistency before posting the next sheet. Gentle humorous near-miss, no students or ridicule. A magnifying glass and corrected sheet with a check mark rest below. No writing, letters or numerals.
```

### changed-calendar

```text
Use case: illustration-story. Original illustration for a Korean teacher workshop about creating a personal work agent. A handmade paper diorama photographed in soft studio light: tactile cut-paper surfaces, clean layered edges, warm cream background, deep teal main objects, restrained coral highlights, tiny muted mustard details. Whimsical but adult and respectful, consistent editorial illustration style. Wide landscape composition, full subject with generous margins. No text, no letters, no numerals, no logos, no real people, no existing characters or memes, no watermark. The picture must explain the metaphor without any written labels. Scene: teacher's desk with two paper calendar cards side by side, an older muted cream calendar card behind and a new coral-tabbed card in front. A teal magnifying glass links a highlighted calendar square on the newer card to the corresponding square on an action checklist. A small paper helper pauses to compare them rather than stacking them blindly. Calendar grids contain no letters or numbers.
```

### reuse-kit

```text
Use case: illustration-story. Original illustration for a Korean teacher workshop about creating a personal work agent. A handmade paper diorama photographed in soft studio light: tactile cut-paper surfaces, clean layered edges, warm cream background, deep teal main objects, restrained coral highlights, tiny muted mustard details. Whimsical but adult and respectful, consistent editorial illustration style. Wide landscape composition, full subject with generous margins. No text, no letters, no numerals, no logos, no real people, no existing characters or memes, no watermark. The picture must explain the metaphor without any written labels. Scene: the same sturdy teal desk organizer and well-used coral-tabbed procedure manual accept a fresh bundle of cream papers with a new coral corner shape. On the other side comes a neatly checked action table, visibly different from an older sheet set beside it. A friendly abstract stationery helper works calmly. Convey same method plus new inputs yields freshly checked results, not copying old answers.
```

## 검토

7개 생성 원본을 직접 확인했습니다. 모두 종이 질감·색·학교 업무 맥락이 일치합니다. `changed-calendar`의 인물은 특정인을 닮지 않은 종이 인형입니다. `reuse-kit`의 보조 캐릭터 실루엣은 다른 컷과 조금 다르지만, 특정 동일 인물의 연속 이야기로 사용하지 않습니다. 글자·실제 개인정보·브랜드는 없습니다. 모든 파일은 300 KB 미만입니다.


# 20차 · 주인공 비유 이미지 8종

생성일: 2026-11-01 KST. 기존 7종을 수정하거나 확대하지 않고, **Codex 내장 `image_gen`으로 각 장면을 새로 생성**했습니다. 청록 네모 머리·크림 얼굴·코랄 안테나를 공통으로 쓰고, 4:3 구도와 크게 과장한 표정·몸짓으로 학교 업무의 상황을 표현했습니다. 실제 인물, 기존 캐릭터, 브랜드, 글자·숫자는 없습니다. 아래 장면은 비유이며 실제 Codex 기능이나 속도를 약속하는 이미지가 아닙니다. 캡션은 HTML에서 제공합니다.

최종 배포 파일은 `cwebp -q 80 -resize 1200 0`으로 변환한 1200×900 WebP이며 각 파일은 300 KB 미만입니다. PNG 원본은 Codex 생성 디렉터리에 보존합니다.

| 파일 | 장면·용도 |
|---|---|
| `meme-overdelivery.webp` | 6장 · 작은 부탁 메모 하나에 서류탑을 만들어 들고 온 로봇. 작은 요청과 과잉 결과의 차이. |
| `meme-keys.webp` | 12장 · 몸보다 큰 학교 열쇠 꾸러미를 들고 신난 로봇, 놀라 물러서는 종이 교사. 필요한 범위만 권한 주기. |
| `meme-confident-error.webp` | 14장 · 종을 부탁했더니 종 장식 케이크를 자신 있게 내미는 로봇. 그럴듯함과 맞는 결과의 차이. |
| `meme-approval.webp` | 19장 · 커다란 결재판을 안고 도장 앞에서 기다리는 로봇. 보내기 전 사람의 결정. |
| `meme-no-instructions.webp` | 20장 · 빈 지침서를 든 채 서류 산에 파묻혀 눈이 휘둥그레진 로봇. 지침 없이 맡겼을 때의 막막함. |
| `meme-date-conflict.webp` | 26장 · 서로 다른 날짜를 가리키는 달력 세 개와 엉킨 연결선, 돋보기 너머 크게 보이는 눈. 근거 자료 대조. |
| `meme-coffee.webp` | 29장 · 절차책 옆에 완료 서류를 쌓고 커피를 마시는 로봇. 반복 절차 재사용의 여유. 실제 수행 시간 보장 아님. |
| `meme-stop-send.webp` | 31장 · 잘못된 날짜 표시가 있는 봉투를 전송 직전에 몸을 날려 붙잡는 로봇. 발송 전에 결과 검토. |

## 20차 생성 프롬프트

### meme-overdelivery

```text
Use case: illustration-story. Create an ORIGINAL FUNNY visual metaphor for an adult teacher workshop. Style: a premium handmade cut-paper diorama / paper toy, tactile paper grain, crisp sculptural layers, soft studio shadows. Unified palette of deep teal, vivid coral, warm cream, tiny mustard accents. Main character ALWAYS an original boxy teal paper office robot with a big rectangular cream face panel, huge expressive black cartoon eyes and eyebrows, coral ball antenna, small articulated paper limbs. NO recognizable existing character. Exaggerated slapstick facial expression and bodily gesture, immediately legible humorous situation rather than polite stock illustration. Main characters and props fill 85 percent of frame; close-to-medium shot, simple uncluttered school staffroom backdrop, wide 4:3 composition. Visually engaging, warm and affectionate, no ridicule of real teachers or students. Absolutely NO written text, NO letters, NO numbers, NO logos, NO watermarks, NO real people or photorealistic human faces; every human if required must be a generic faceless/simple-face paper toy. Calendar grids and documents only use blank squares, abstract lines, pictorial icons and ticks. Image caption will be added separately in HTML. The teacher's vague request has produced a comically excessive result: the small grinning robot proudly balances a gigantic tottering tower of handmade blank documents, spreadsheets and enormous folders reaching far above its head, one tiny simple note on the desk beside it as the original request. Robot is beaming with absurd confidence despite shaking knees and paper sheets spilling everywhere. A simple paper teacher hand holds the tiny request with bemused posture. The humorous contrast between one tiny request and mountainous unwanted output must dominate.
```

### meme-keys

```text
Use case: illustration-story. Create an ORIGINAL FUNNY visual metaphor for an adult teacher workshop. Style: a premium handmade cut-paper diorama / paper toy, tactile paper grain, crisp sculptural layers, soft studio shadows. Unified palette of deep teal, vivid coral, warm cream, tiny mustard accents. Main character ALWAYS an original boxy teal paper office robot with a big rectangular cream face panel, huge expressive black cartoon eyes and eyebrows, coral ball antenna, small articulated paper limbs. NO recognizable existing character. Exaggerated slapstick facial expression and bodily gesture, immediately legible humorous situation rather than polite stock illustration. Main characters and props fill 85 percent of frame; close-to-medium shot, simple uncluttered school staffroom backdrop, wide 4:3 composition. Visually engaging, warm and affectionate, no ridicule of real teachers or students. Absolutely NO written text, NO letters, NO numbers, NO logos, NO watermarks, NO real people or photorealistic human faces; every human if required must be a generic faceless/simple-face paper toy. Calendar grids and documents only use blank squares, abstract lines, pictorial icons and ticks. Image caption will be added separately in HTML. The robot has been given every key in the school. It proudly holds a ridiculously gigantic ring with dozens of oversized brass and teal paper keys, nearly bigger than its body; some keys drag along the ground. Beside it a generic paper toy teacher in a cream cardigan leans backwards with huge worried eyes, raised palms and three very large blue paper sweat droplets. Robot looks innocently delighted. The whole joke is granting far too much access. No real face or text.
```

### meme-confident-error

```text
Use case: illustration-story. Create an ORIGINAL FUNNY visual metaphor for an adult teacher workshop. Style: a premium handmade cut-paper diorama / paper toy, tactile paper grain, crisp sculptural layers, soft studio shadows. Unified palette of deep teal, vivid coral, warm cream, tiny mustard accents. Main character ALWAYS an original boxy teal paper office robot with a big rectangular cream face panel, huge expressive black cartoon eyes and eyebrows, coral ball antenna, small articulated paper limbs. NO recognizable existing character. Exaggerated slapstick facial expression and bodily gesture, immediately legible humorous situation rather than polite stock illustration. Main characters and props fill 85 percent of frame; close-to-medium shot, simple uncluttered school staffroom backdrop, wide 4:3 composition. Visually engaging, warm and affectionate, no ridicule of real teachers or students. Absolutely NO written text, NO letters, NO numbers, NO logos, NO watermarks, NO real people or photorealistic human faces; every human if required must be a generic faceless/simple-face paper toy. Calendar grids and documents only use blank squares, abstract lines, pictorial icons and ticks. Image caption will be added separately in HTML. The robot confidently presents an utterly wrong school output: on the desk a tiny request card clearly pictures a simple school bell, but the robot proudly offers an enormous elaborate birthday cake with a school bell perched on top, surrounded by folders and a celebratory paper flourish. Its smug huge grin, one arm triumphantly extended, and perfect posture sharply contrast with the generic paper toy teacher's frozen puzzled expression and pointing finger toward the small bell request. A metaphor for a polished confident answer that misses the actual task. No words, no lettering on cake.
```

### meme-approval

```text
Use case: illustration-story. Create an ORIGINAL FUNNY visual metaphor for an adult teacher workshop. Style: a premium handmade cut-paper diorama / paper toy, tactile paper grain, crisp sculptural layers, soft studio shadows. Unified palette of deep teal, vivid coral, warm cream, tiny mustard accents. Main character ALWAYS an original boxy teal paper office robot with a big rectangular cream face panel, huge expressive black cartoon eyes and eyebrows, coral ball antenna, small articulated paper limbs. NO recognizable existing character. Exaggerated slapstick facial expression and bodily gesture, immediately legible humorous situation rather than polite stock illustration. Main characters and props fill 85 percent of frame; close-to-medium shot, simple uncluttered school staffroom backdrop, wide 4:3 composition. Visually engaging, warm and affectionate, no ridicule of real teachers or students. Absolutely NO written text, NO letters, NO numbers, NO logos, NO watermarks, NO real people or photorealistic human faces; every human if required must be a generic faceless/simple-face paper toy. Calendar grids and documents only use blank squares, abstract lines, pictorial icons and ticks. Image caption will be added separately in HTML. A secretary robot waits with an ENORMOUS coral approval clipboard held upright like a shield, staring intently with wide expectant eyes at a small empty stamp pad on the desk. Its tiny legs are visibly crossed from patiently waiting, a tower of outgoing sealed envelopes sits safely untouched beside it, an absurdly huge analog clock without numbers in background. Funny tension: ready to do everything but carefully waiting for human approval. Use an inviting humorous expression, not sadness. No text on clipboard, stamp or clock.
```

### meme-no-instructions

```text
Use case: illustration-story. Create an ORIGINAL FUNNY visual metaphor for an adult teacher workshop. Style: a premium handmade cut-paper diorama / paper toy, tactile paper grain, crisp sculptural layers, soft studio shadows. Unified palette of deep teal, vivid coral, warm cream, tiny mustard accents. Main character ALWAYS an original boxy teal paper office robot with a big rectangular cream face panel, huge expressive black cartoon eyes and eyebrows, coral ball antenna, small articulated paper limbs. NO recognizable existing character. Exaggerated slapstick facial expression and bodily gesture, immediately legible humorous situation rather than polite stock illustration. Main characters and props fill 85 percent of frame; close-to-medium shot, simple uncluttered school staffroom backdrop, wide 4:3 composition. Visually engaging, warm and affectionate, no ridicule of real teachers or students. Absolutely NO written text, NO letters, NO numbers, NO logos, NO watermarks, NO real people or photorealistic human faces; every human if required must be a generic faceless/simple-face paper toy. Calendar grids and documents only use blank squares, abstract lines, pictorial icons and ticks. Image caption will be added separately in HTML. First day at the school staffroom without any instructions: robot almost buried in a towering avalanche of blank forms and untidy files around it, only its giant shocked face, raised hands and tiny feet visible. Its big eyes are wildly mismatched in panic, eyebrows sky-high, three huge paper sweat drops and a tiny crooked antenna. It holds one completely blank manual open upside down while documents rain around it. Exaggerated comic overwhelm, with a single empty instruction folder in the foreground. No text.
```

### meme-date-conflict

```text
Use case: illustration-story. Create an ORIGINAL FUNNY visual metaphor for an adult teacher workshop. Style: a premium handmade cut-paper diorama / paper toy, tactile paper grain, crisp sculptural layers, soft studio shadows. Unified palette of deep teal, vivid coral, warm cream, tiny mustard accents. Main character ALWAYS an original boxy teal paper office robot with a big rectangular cream face panel, huge expressive black cartoon eyes and eyebrows, coral ball antenna, small articulated paper limbs. NO recognizable existing character. Exaggerated slapstick facial expression and bodily gesture, immediately legible humorous situation rather than polite stock illustration. Main characters and props fill 85 percent of frame; close-to-medium shot, simple uncluttered school staffroom backdrop, wide 4:3 composition. Visually engaging, warm and affectionate, no ridicule of real teachers or students. Absolutely NO written text, NO letters, NO numbers, NO logos, NO watermarks, NO real people or photorealistic human faces; every human if required must be a generic faceless/simple-face paper toy. Calendar grids and documents only use blank squares, abstract lines, pictorial icons and ticks. Image caption will be added separately in HTML. The robot investigates conflicting dates: three enormous desktop calendars surround it, each with a different brightly highlighted blank grid square. It leans far forward through a comically gigantic magnifying glass that enlarges ONE huge baffled eye, with its other hand scratching its head and antenna bent in confusion. Three coral paths from the calendars tangle into a knot on the desk. All calendar cells completely without numbers or letters. The magnified eye and contradictory highlighted squares carry the joke.
```

### meme-coffee

```text
Use case: illustration-story. Create an ORIGINAL FUNNY visual metaphor for an adult teacher workshop. Style: a premium handmade cut-paper diorama / paper toy, tactile paper grain, crisp sculptural layers, soft studio shadows. Unified palette of deep teal, vivid coral, warm cream, tiny mustard accents. Main character ALWAYS an original boxy teal paper office robot with a big rectangular cream face panel, huge expressive black cartoon eyes and eyebrows, coral ball antenna, small articulated paper limbs. NO recognizable existing character. Exaggerated slapstick facial expression and bodily gesture, immediately legible humorous situation rather than polite stock illustration. Main characters and props fill 85 percent of frame; close-to-medium shot, simple uncluttered school staffroom backdrop, wide 4:3 composition. Visually engaging, warm and affectionate, no ridicule of real teachers or students. Absolutely NO written text, NO letters, NO numbers, NO logos, NO watermarks, NO real people or photorealistic human faces; every human if required must be a generic faceless/simple-face paper toy. Calendar grids and documents only use blank squares, abstract lines, pictorial icons and ticks. Image caption will be added separately in HTML. After saving a reusable procedure, robot is blissfully relaxed at a school office desk: reclined in a small swivel chair, legs comfortably crossed on a low footrest, huge satisfied eyes half closed, holding a large steaming coral coffee mug. Beside it an open well-worn illustrated manual with pictorial step arrows, a neat completed stack of blank forms with big teal ticks, and a still-tidy incoming tray. The completed pile is comically much taller than the relaxed robot. Warm smug satisfaction; metaphor for repeatable process saving effort, no speed claim or literal timer.
```

### meme-stop-send

```text
Use case: illustration-story. Create an ORIGINAL FUNNY visual metaphor for an adult teacher workshop. Style: a premium handmade cut-paper diorama / paper toy, tactile paper grain, crisp sculptural layers, soft studio shadows. Unified palette of deep teal, vivid coral, warm cream, tiny mustard accents. Main character ALWAYS an original boxy teal paper office robot with a big rectangular cream face panel, huge expressive black cartoon eyes and eyebrows, coral ball antenna, small articulated paper limbs. NO recognizable existing character. Exaggerated slapstick facial expression and bodily gesture, immediately legible humorous situation rather than polite stock illustration. Main characters and props fill 85 percent of frame; close-to-medium shot, simple uncluttered school staffroom backdrop, wide 4:3 composition. Visually engaging, warm and affectionate, no ridicule of real teachers or students. Absolutely NO written text, NO letters, NO numbers, NO logos, NO watermarks, NO real people or photorealistic human faces; every human if required must be a generic faceless/simple-face paper toy. Calendar grids and documents only use blank squares, abstract lines, pictorial icons and ticks. Image caption will be added separately in HTML. Slapstick near-miss before sending an unchecked school announcement: robot lunges horizontally across its desk with huge horrified eyes and both arms outstretched, catching a giant cream envelope just before it enters a simple paper smartphone showing generic speech-bubble shapes. The envelope has a small calendar icon with a CORAL cross through its highlighted square, clearly a wrong-date warning without words. Papers and coffee tilt behind the robot, feet flying upward. Freeze the dramatic instant of stopping a mistaken announcement, no message actually sent, no real messaging app branding.
```

## 20차 직접 시각 검토

8개 원본 전체를 직접 표시해 확인했습니다. 모든 장면에서 얼굴과 주된 소품이 크게 보이고, 무표정한 장식 삽화보다 상황의 대비가 뚜렷합니다. 서류 산·열쇠 과잉·엉뚱한 케이크·대기·지침 부재·날짜 충돌·재사용 후 여유·발송 직전 제동이 각기 구별됩니다. 인간은 일반적인 종이 인형이고 실제 얼굴을 흉내 내지 않습니다. 문서는 선·도형·체크 기호만 있으며 한글·영문 문구·실제 개인정보가 없습니다. 스마트폰은 브랜드 없는 말풍선으로 처리했습니다. 원본을 잘라내지 않고 같은 비율로 축소했으므로 이미지 안 인물·소품이 새로 잘리지 않습니다.

## 20차-2 승인 비유 보강

상태: 20차-1 검토 뒤 실제 적용. 참조 이미지는 5f2fd47 커밋의 기존 승인 그림입니다. 새 파일을 `public/assets/gen/meme-approval.webp`로 저장했습니다.

- 생성: Codex 내장 image_gen, 2026-11-01 KST
- 참조: public/assets/gen/meme-approval.webp — 색·재질·캐릭터 참조만 사용
- 원본: /Users/hoonikim/.codex/generated_images/01a192af-3669-7b31-a1a8-60cbb33e715d/exec-8748255f-a361-442a-9b7b-06668fe3cc0d.png
- 후보: /tmp/round20-approval-replacement/meme-approval.webp
- 변환: cwebp -q 80 -resize 1200 900

## 실제 프롬프트

```text
Use case: illustration-story. Create a NEW much funnier version of the provided school-office approval metaphor. Reference image is STYLE AND CHARACTER reference only: preserve teal boxy paper robot, cream face panel, coral antenna, coral/teal/cream palette and handmade paper diorama material. Replace the calm sitting composition completely. Wide landscape exactly 4:3. A tiny teal secretary robot is wobbling comically on splayed trembling legs under a RIDICULOUSLY HUGE upright coral approval clipboard, twice its entire body height. The clipboard tilts dramatically sideways with an absurd thick tower of blank draft documents clipped to its top. Robot grips the bottom edge with both hands, bending backwards, its enormous wide eyes bulging, eyebrows sky-high, open wavy mouth and THREE HUGE PALE BLUE PAPER SWEAT DROPS. A small empty teacher chair and a giant coral approval stamp safely resting on the teacher's desk are clearly visible to the right; the robot is presenting the clipboard toward the teacher's side, NOT stamping anything itself. A neat stack of sealed outgoing envelopes remains motionless in a closed tray waiting for the teacher's decision. Key joke: the assistant is extremely ready with too many drafts and can barely hold the approval request, but still waits before sending. Make the exaggerated disproportion and physical wobble immediately funny, character and clipboard fill 85 percent of frame, simple school staffroom backdrop with soft studio lighting, clean tactile paper sculpture, no photorealistic humans. Do not add clock or complicated extra props. No actual transmission or approval is shown. ABSOLUTELY NO text, no letters, no numerals, no logos, no watermark, no existing characters. Pages may contain only pictorial simple lines, no words. No real-person face. Do not repeat the calm restrained pose from reference.
```

## 직접 시각 검토

원본을 직접 표시해 확인했습니다. 로봇의 몸보다 큰 결재판과 여러 겹의 초안이 기울어 있고, 작은 로봇이 다리를 벌리고 버티며 세 개의 큰 땀방울과 벌어진 입으로 당황함을 드러냅니다. 이전 차분한 컷보다 비례 차이와 동작이 훨씬 크게 읽힙니다. 오른쪽에 빈 교사 의자와 아직 찍지 않은 도장, 발송하지 않은 봉투함을 배치해 ‘보내기 전 교사의 결정’ 의미를 유지했습니다. 로봇이 스스로 도장을 찍거나 봉투를 발송하는 장면이 없습니다. 원래의 청록·코랄·크림 종이모형 스타일을 유지했고, 글자·로고·실제 인물은 없습니다.

최종 HTML 캡션은 ‘초안은 준비됐어요. 보내도 될까요?’처럼 승인 대상 행동에 한정해 쓰는 것이 적절합니다. 모든 행동에 승인을 요구하는 실제 기능으로 설명하지 않습니다.

### 20차-2 부 표지의 역할 구분

새 이미지를 추가 생성하지 않고 위의 기존 창작 원본을 크게 사용합니다. 2장은 `new-colleague.webp`로 지침을 묻는 첫날, 16장은 `approval-tray.webp`로 범위와 승인, 22장은 `agent-studio.webp`로 직접 조립을 예고합니다. 1장과 22장의 같은 작업대는 첫 약속에서 실제 만들기로 돌아오는 연결입니다. 세 파일의 프롬프트는 위 19차 생성 기록을 그대로 따릅니다.
