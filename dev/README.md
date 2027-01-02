# 개발판 (seotbang.com/dev/)

새 기능·이벤트를 본 사이트에 올리기 전에 시험하는 곳. 검색에는 안 잡힌다(noindex, robots.txt).

## 두 가지 모드
- **연습 모드(기본)**: 실제 DB에 안 붙는다. 데모 로그인, 올린 사진·기록은 이 기기에만 저장되고 본 사이트 저장값과 섞이지 않는다(`stb-dev:` 앞머리). 위 줄의 "연습 기록 지우기"로 초기화.
- **실제 데이터 모드**: 주소에 `?live=1`. 진짜 서트방 DB를 읽고 쓴다. 로그인은 본 사이트(seotbang.com)에서 먼저 해 두면 그대로 이어진다(카카오 로그인은 본 사이트 주소로 돌아감). `?live=0`이면 연습 모드로.

## 작업 순서
1. `sh dev/sync.sh pull` — 본 사이트 최신 파일을 dev/ 로 복사
2. dev/app.js, dev/style.css 에서 개발 → main에 머지하면 seotbang.com/dev/ 에 뜬다 (본 사이트는 그대로)
3. 확인이 끝나면 `sh dev/sync.sh push` 로 본 사이트에 옮기고 index.html `?v=` 번호를 올려 머지
4. 새 DB 표가 필요한 이벤트는 SQL을 먼저 넣어야 실제 데이터 모드에서 시험할 수 있다(연습 모드는 SQL 없이도 됨, 데모 저장소에 맞춰 demoApi도 함께 만들 것)

- 수정 메모 핀: 화면 오른쪽 아래 "수정 메모 남기기" → 고칠 곳을 누르거나 끌어서 영역을 잡고 메모. 새 메모는 운영진 웹 푸시(kakao-notify, kind note)로 알림. Supabase `dev_notes` 표(dev/dev_notes.sql)에 저장, 누구나 보고 "고침 완료" 표시. "메모 n"으로 전체 목록
- 클로드로 보내기: 메모 창과 목록의 "클로드로 보내기"를 누르면 클로드가 바로 고치기 시작한다. 정해 둔 한 사람이 서트방에 로그인한 기기에서만 보인다(`bingo_settings`의 `claude_sender`). Edge Function `note-to-claude`, SQL은 `dev/note_to_claude.sql`, 호출 토큰은 함수 비밀값 `CLAUDE_FIRE_TOKEN`
- 연습 모드는 참가자가 없으면 예시 참가자 10명(가짜)을 채운다. 위 줄 "예시 랭킹 넣기"로 다시 넣기

dev/app.js의 그림 주소는 `../assets/`(sync.sh가 바꿔 줌). dev/index.html은 config.js 대신 dev.js를 읽는다.

## 1월 496 이벤트

`event496.js`·`event496.css`(저장소 맨 위)를 본 사이트와 개발판이 함께 쓴다. app.js에는 연결하는 줄만 있다. 연습 모드에서는 이벤트 화면 맨 아래 "테스트 날짜"로 1월 1일~2월 2일을 바꿔 볼 수 있다. DB는 `supabase/event-496.sql`.

## 개인 페이지·레벨·아바타·댓글

`level.js`·`level.css`·`avatar.js`(저장소 맨 위)를 함께 쓴다. app.js에는 연결하는 줄만 있고, index.html에서 이 파일들을 안 부르면 기능이 꺼진다. 연습 모드에서는 내 페이지(#/u/…) 맨 아래 버튼으로 경험치를 올려 볼 수 있다. 점수·상점 값은 서버(`supabase/level.sql`)가 기준이라 `avatar.js`의 값, `level.js`의 RULES와 함께 바꾼다.
