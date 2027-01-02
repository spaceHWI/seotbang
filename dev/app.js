/* 서트방 미션 빙고 */
(() => {
"use strict";

// 2027년 2~4월(2/1~4/30) 7x7 미션 빙고. [칸에 보이는 짧은 이름, 덧붙는 조건]
const CELLS = [
  ["7분대", ""],
  ["월 20일", ""],
  ["한라산 일출", ""],
  ["60K-E", ""],
  ["사려니 20km", ""],
  ["우중런", ""],
  ["3개월→ 750km", ""],
  ["아이싱 5회", ""],
  ["둘레길", ""],
  ["월→ 300km", ""],
  ["벙주", ""],
  ["5km TT", ""],
  ["2백록", ""],
  ["러닝 그림자", ""],
  ["소정방", ""],
  ["단사 5회", ""],
  ["러닝화 세탁", ""],
  ["주→ 100km", ""],
  ["월↑ 10,000m+", ""],
  ["7일 연속", ""],
  ["일 2회", ""],
  ["러닝 셀카", ""],
  ["일↑ 1,500m+", ""],
  ["백록담", ""],
  ["1km*7", ""],
  ["40K-E", ""],
  ["모닝 커피", ""],
  ["3윗세", ""],
  ["돈평돈", ""],
  ["프로틴", ""],
  ["무정차 10km", ""],
  ["침엽수림", ""],
  ["한라산 별", ""],
  ["월→ 150km", ""],
  ["50회", ""],
  ["해안도로 일출", ""],
  ["야트", ""],
  ["월↑ 3,000m+", ""],
  ["설연휴", ""],
  ["1100도로", ""],
  ["10km 빌드업", ""],
  ["찍터벌", ""],
  ["꽃길 러닝", ""],
  ["400m*10개", ""],
  ["트랙벙 5회", ""],
  ["오름 2개", ""],
  ["행사 참여", ""],
  ["05:01 전", ""],
  ["3개월↑ 25,000m+", ""],
];
// 칸을 누르면 보이는 미션 이름
const NAMES = [
  "7분대 조깅 60분",
  "월 누적 20일 러닝",
  "한라산 일출",
  "60km-effort 이상",
  "사려니 숲길 왕복 20km",
  "우중런",
  "3개월 누적 거리 750km",
  "아이싱 도장깨기",
  "둘레길",
  "월 누적 거리 300km",
  "벙주",
  "5km TT",
  "2백록",
  "달리는 그림자샷",
  "소정방 폭포수 맞기",
  "단체사진 5회",
  "러닝화 세탁",
  "7일 누적 100km",
  "월 누적 상승 10,000m",
  "7일 연속 러닝",
  "하루 두 탕",
  "러닝 셀카",
  "일 누적 상승 1,500m",
  "백록담",
  "1km 인터벌 7개",
  "40km-effort 이상",
  "모닝벙 후 모닝 커피",
  "돈내코 출발 3윗세",
  "돈평돈",
  "러닝 후 단백질 섭취",
  "무정차 10km",
  "침엽수림 러닝",
  "한라산에서 별 보기",
  "월 누적 거리 150km",
  "누적 러닝 50회",
  "해안도로 러닝 중 일출",
  "야간 트레일 러닝",
  "월 누적 상승 3,000m",
  "설연휴",
  "1100도로 왕복",
  "10k 빌드업",
  "찍터벌",
  "꽃길 러닝",
  "400m 인터벌 10개",
  "트랙 도장깨기",
  "오름 2개 연속 오르기",
  "서트방 행사 참여",
  "05:01 전 러닝",
  "3개월 누적 상승 25,000m",
];
// 칸을 누르면 보이는 가이드
const GUIDES = [
  "평균 페이스 7'00\"~7'59\"/km로 최소 60분 이상 달리기. 상승고도 50m 이하.",
  "한 달에 20일 이상 러닝.",
  "해발 1,400m 이상에서 일출 시간대 태양이 확인되는 사진. 해가 보여야 함. 사라오름 전망대는 특별 인정. 흔들림, 수평 안 맞음, 초점 나감, 일출 판별 불가 사진은 반려.",
  "상승 100m당 거리 1km로 환산. 미션 성공 예: 60km/0m+ 또는 40km/2000m+ 등.",
  "페이스 8'59\"/km(6.7km/h) 이하.",
  "거리 5km 이상, 페이스 9'59\"/km(6km/h) 이하. 설중런 가능.",
  "2/1부터 달린 거리 합산.",
  "서귀포권 아이싱 포인트(막숙, 자구리, 태웃개, 구두미, 정모시, 돈내코, 논짓물, 베릿내, 솜반천, 소정방, 농개, 족지물 등)에서 무릎 이상 높이 아이싱 5회. 각 회차 5km 이상 러닝 기록 첨부.",
  "2구간 돌오름길 8km, 3구간 동백길 11.3km, 4구간 수악길 11.5km 중 최소 한 구간 완주. 페이스 11'59\"/km(5km/h) 이하.",
  "한 달 누적 거리 300km 이상.",
  "서트방 벙 올리기. 본인 외 1인 이상 참여 시 인정.",
  "정해진 거리를 얼마나 빠르게 달릴 수 있는지 자신의 현재 실력을 측정.",
  "성판악이나 관음사 출발하여 두 번 오르내리기. 방향 무관. 시간 제한 없음.",
  "달리는 포즈의 본인 그림자 사진. 5km 이상 달린 기록과 함께 인증.",
  "5km 이상 러닝 후 전신이 폭삭 젖도록 정수리에 폭포수 맞는 사진.",
  "본인이 나온 서트방 단체 사진. 단체 셀카 가능. 본인이 찍어 준 단체사진 불가.",
  "비포 & 애프터 사진 인증.",
  "7일 동안 누적 거리 100km 달리기. 시작 요일 무관.",
  "한 달 누적 상승 10,000m 이상.",
  "하루 30분 이상, 7일 연속 러닝한 기록 캡처. 시작 요일 무관.",
  "1회 당 최소 5km. 두 운동 사이 최소 3시간의 휴식이 있어야 인정.",
  "신원 식별이 가능해야 하고 달리면서 찍은 게 확인되어야 함. 5km 이상 달린 기록과 함께 인증.",
  "운동 횟수 무관.",
  "정상석 또는 정상목과 본인이 같이 나온 인증샷.",
  "페이스 그래프 첨부.",
  "상승 100m당 거리 1km로 환산. 미션 성공 예: 40km/0m+ 또는 30km/1000m+ 등.",
  "서트방 아침 러닝벙 후 함께 마시는 커피의 단체샷. 5km 이상 달린 기록과 함께 인증.",
  "돈내코-윗세오름-어리목-윗세오름-영실-윗세오름-돈내코. 약 35km/2450m. 시간 제한 없음. 단, 3월까지 영실 및 어리목 입산 c/o 12시, 윗세오름에서 남벽분기점 방면 c/o 13시, 남벽분기점 하산 c/o 14시 엄수. 4월부터는 각각 15시, 14시, 15시.",
  "돈내코 탐방로로 평궤 대피소까지 갔다가 돈내코로 내려오는 코스. 경로가 보이는 기록 캡처.",
  "5km 이상 러닝 후 30분 이내 프로틴바, 쉐이크, 생선, 닭가슴살, 고기 등 섭취 인증.",
  "중간 멈춤 없이 10km 달리기. 페이스 7'59\"/km(7.5km/h) 이하.",
  "편백나무, 삼나무 등 쭉쭉 뻗은 나무들로 이루어진 숲에서 달리는 내가 찍힌 사진. 5km 이상 달린 기록과 함께 인증.",
  "해발 1,400m 이상에서 찍은 별 사진. 사라오름 전망대는 특별 인정.",
  "한 달 누적 거리 150km 이상.",
  "2/1부터 합산.",
  "태양이 떠오르는 순간을 포착. 해가 보여야 함. 수평, 초점 등 기본 요건 충족 필. 5km 이상 달린 기록과 함께 인증.",
  "19시 이후 시작한 거리 5km 이상, 코스 확인이 가능한 지도를 캡처. 페이스 11'59\"/km(5km/h) 이하.",
  "한 달 누적 상승 3,000m 이상.",
  "2월 6~9일 설연휴 기간 중 5km 이상 3회 러닝.",
  "탐라대 로터리 출발, 1100고지 반환 총 20km. 페이스 7'59\"/km(7.5km/h) 이하.",
  "각자 수준에 맞는 페이스로 빌드업. 페이스 그래프 첨부.",
  "서트방 벙에서 주행 중 대열 앞뒤를 오가며 촬영한 사진. 트랙 러닝, 종료 지점, 휴식 중 촬영 및 초점 나감, 성의 부족 사진 반려.",
  "매화, 목련, 유채꽃, 벚꽃 등 꽃길 달리는 본인 사진. 셀카 가능. 3km 이상 달린 기록과 함께 인증.",
  "페이스 그래프 첨부.",
  "서트방 트랙벙 참여 5회. (안덕, 김영관, 강창학, 서귀고, 남원 등 서귀포권 트랙)",
  "1회 러닝에 두 오름의 정상에 오르고 운동 경로 확인이 가능한 지도를 캡처 또는 두 정상에서 인증샷을 찍어 두 오름의 이름과 함께 업로드. 송악산, 한라산(백록담), 사라오름처럼 실제 정상이 출입 금지인 경우 개방된 정상 방문 인정. 거리 9km 이상. 페이스 11'59\"/km(5km/h) 이하.",
  "서트방에서 진행하는 벼룩시장, 릴레이, 공식 대회 단체 참가 등 참여. 일반 벙 미인정.",
  "거리 5km 이상. 시작 시간과 거리가 보이는 화면 캡처.",
  "2/1부터 합산.",
];
// 판 크기와 저장 번호. 12월 빙고(칸 0~24)와 섞이지 않게 이번 판 칸은 DB에 100번부터 저장한다.
const N = 7, BASE = 100;
const cellName = c => (c >= BASE && c < BASE + CELLS.length ? NAMES[c - BASE] : `12월 빙고 ${c + 1}번 칸`);
// 공통 규칙
const RULES = [
  "1회 러닝 당 미션 하나 수행. 동시간대 러닝을 끊어 기록하면 인정하지 않습니다.",
  "러닝 종료 3시간 후 다음 러닝 미션을 시작할 수 있습니다.",
  "실내 트레드밀 인증 시 운동 종료 직후 콘솔(계기판) 전체화면 사진 제출. 기록 확인이 안 되거나 의심되면 승인하지 않습니다.",
  "미션 이름에 \"누적\"이 들어간 미션은 달성일에 일반 미션 1개와 중복 인증할 수 있습니다.",
  "모든 미션은 2월 1일 00시 이후 러닝으로만 인증할 수 있습니다.",
];
const RULES_HTML = `<ul class="rules">${RULES.map(r => `<li>${r}</li>`).join("")}</ul>`;
// 상품
const PRIZE_HTML = `<section class="prize" aria-label="상품">
  <div class="prize-h"><h2>상품</h2><span>2월 1일 ~ 4월 30일</span></div>
  <figure class="prize-1">
    <span class="prize-rank">1등</span>
    <img src="../assets/prize-norda005.webp" alt="노다 005 러닝화" width="440" height="199" loading="lazy" decoding="async">
    <figcaption>norda 005</figcaption>
  </figure>
  <ul class="prize-rest">
    <li><b>2등</b><span>미정</span></li>
    <li><b>3등</b><span>미정</span></li>
    <li><b>4~8등</b><span>커피 쿠폰</span></li>
  </ul>
</section>`;

// 칸 아이콘: Lucide (https://lucide.dev), ISC 라이선스. Copyright (c) Lucide Icons and Contributors.
// 24x24, 선 굵기 2, 한 가지 색(currentColor). 트랙벙은 ellipse에 안쪽 레인 선 하나를 더했다.
const ICONS = [
  /* 0 단체사진 */ '<path d="M4 9V5h4M28 9V5h-4M4 23v4h4M28 23v4h-4"/><circle cx="8.5" cy="14.5" r="2.3"/><circle cx="23.5" cy="14.5" r="2.3"/><path d="M9.5 24c0-4 3-6.5 6.5-6.500s6.5 2.5 6.5 6.5"/><circle class="f-a" cx="16" cy="12" r="3.3"/>',
  /* 1 누적 상승 */ '<path d="M2.5 27l9-15 4.5 7 3-4 7 12z"/><path class="s-a" d="M25 13V4M21.5 7.500L25 4l3.5 3.5"/>',
  /* 2 오름 2개 */ '<path class="f-b" d="M2 26c2.5-8 6-12 9.5-12 3 0 5.5 3 7.5 7"/><path class="f-c" d="M11 26c2-6.5 5-10 8.5-10s7 3.5 10.5 10z"/><path d="M2 26h28"/>',
  /* 3 해안도로 일출 */ '<path class="f-b" d="M9 18a7 7 0 0114 0z"/><path d="M16 5v3M6.5 9l2 2M25.5 9l-2 2M3 18h26"/><path class="s-c" d="M4 23c2-2 4-2 6 0s4 2 6 0 4-2 6 0 4 2 6 0M7 27.500c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/>',
  /* 4 백록담 */ '<path d="M2.5 27L10 12.500c.8-1.5 2-1.8 3.2-1l2.8 1.8 2.8-1.800c1.2-.8 2.4-.5 3.2 1L29.5 27z"/><ellipse class="f-c" cx="16" cy="17.5" rx="4.5" ry="1.8"/>',
  /* 5 야간 트레일 */ '<path class="f-b" d="M22.5 3.500a6.5 6.5 0 106 8.5 5 5 0 01-6-8.500z"/><path d="M8 5v4M6 7h4"/><path d="M2.5 28l8.5-12 4 5 3-3.5 8.5 10.500z"/>',
  /* 6 셀카 */ '<rect x="9" y="3" width="14" height="26" rx="3"/><circle class="f-b" cx="16" cy="13" r="4.3"/><path d="M14.2 13.800c1 1 2.6 1 3.6 0"/><circle class="f-a" cx="16" cy="24" r="1.4"/>',
  /* 7 7분대 조깅 */ '<circle cx="16" cy="18" r="9.5"/><path d="M13 3.500h6M16 3.500v5M24 9.500l2-2"/><path class="s-a" d="M16 18v-5.5"/><path d="M16 18l3.5 2"/>',
  /* 8 장거리 */ '<path d="M5 29L13 4M27 29L19 4"/><path class="s-a" d="M16 27.500v-4M16 18.500v-3M16 11v-2"/><path class="f-b" d="M2 12l4-5 3 3.500"/>',
  /* 9 트랙벙 */ '<rect class="f-a" x="2.5" y="7.5" width="27" height="17" rx="8.5"/><rect class="f-cell" x="9" y="13" width="14" height="6" rx="3"/><path d="M16 7.500V13M16 19v5.5"/>',
  /* 10 350km */ '<path d="M5 22c0-2 .8-3 2-3.300l3-6.2 3 1c1 3 3 5 6 5.800l6 1.500c2 .5 3 1.7 3 3.200v1H5z"/><path class="s-a" d="M5 24.800h23"/><path d="M1.5 13.500H6M1 17.500h3.5"/><path class="f-b" d="M22 2l-4 6h3.500l-1.5 5 5-7h-3.500z"/>',
  /* 11 모닝커피 */ '<path d="M5.5 13h17v6a7 7 0 01-7 7h-3a7 7 0 01-7-7z"/><path d="M22.5 15h2a3 3 0 010 6H22M5 29.500h18"/><path class="s-a" d="M11 9.500c-1.2-1.5 1.2-2.5 0-4.500M16.5 9.500c-1.2-1.5 1.2-2.5 0-4.5"/>',
  /* 12 연속 4일 */ '<path class="f-a" d="M16.5 2.500c.5 5 6.5 7 6.5 13.500a7 7 0 01-14 0c0-2.8 1.3-4.3 2.5-5.8.4 2 1.3 3 2.5 3 0-4 .5-7.2 2.5-10.700z"/><circle class="dot" cx="8.5" cy="28" r="1.6"/><circle class="dot" cx="13.5" cy="28" r="1.6"/><circle class="dot" cx="18.5" cy="28" r="1.6"/><circle class="dot" cx="23.5" cy="28" r="1.6"/>',
  /* 13 풍경 사진 */ '<rect x="3" y="6" width="26" height="20" rx="2.5"/><circle class="f-b" cx="22.5" cy="12" r="2.6"/><path d="M3.5 23l6.5-7.5 5 5 3-3 10.5 8"/>',
  /* 14 찍터벌 */ '<path d="M11 9l2-4h6l2 4"/><rect x="3" y="9" width="26" height="17" rx="3"/><circle cx="16" cy="17.5" r="5.2"/><circle class="f-a" cx="16" cy="17.5" r="2.2"/><circle class="dot" cx="24.5" cy="13" r="1"/>',
  /* 15 새 친구 */ '<circle cx="10.5" cy="12" r="3.5"/><circle cx="22" cy="13" r="3"/><path d="M3.5 27c0-5 3-8 7-8s7 3 7 8M19 20.500c.9-.9 1.9-1.3 3-1.3 3.5 0 6 2.6 6 7.3"/><path class="f-a" d="M16.5 8c-2.2-1.6-3.3-2.7-3.3-4.100a1.8 1.8 0 013.3-1 1.8 1.8 0 013.3 1c0 1.4-1.1 2.5-3.3 4.100z"/>',
  /* 16 돈평돈 */ '<path d="M3.5 27L16 7l12.5 20"/><path class="s-a" d="M9.5 21.500l3.2-5.200M12.7 16.300l-3.4.6M12.7 16.300l.6 3.400M19.3 16.300l3.2 5.200M22.5 21.500l-3.4-.6M22.5 21.500l.6-3.4"/><path class="f-b" d="M16 7V2.500l4 1.8-4 1.7"/><circle class="dot" cx="3.5" cy="27" r="1.6"/><circle class="dot" cx="28.5" cy="27" r="1.6"/>',
  /* 17 아이싱 */ '<path class="s-c" d="M16 3v15M9.5 6.800l13 7.500M22.5 6.800l-13 7.500M13.5 4l2.5 2 2.5-2M13.5 17l2.5-2 2.5 2"/><path d="M3.5 24c2.1-2 4.2-2 6.3 0s4.1 2 6.2 0 4.1-2 6.2 0 4.2 2 6.3 0M3.5 28.500c2.1-2 4.2-2 6.3 0s4.1 2 6.2 0 4.1-2 6.2 0 4.2 2 6.3 0"/>',
  /* 18 5km TT */ '<path d="M7 3.500v25.5"/><path class="f-a" d="M7 4.500h20l-4.5 6 4.5 6H7z"/><text class="t" x="14.8" y="13.7">5K</text>',
  /* 19 주 5일 */ '<rect x="4" y="6" width="24" height="22" rx="3"/><path d="M4 12.500h24M10 3.500v5M22 3.500v5"/><circle class="f-a thin" cx="9.5" cy="17.5" r="1.9"/><circle class="f-a thin" cx="14" cy="17.5" r="1.9"/><circle class="f-a thin" cx="18.5" cy="17.5" r="1.9"/><circle class="f-a thin" cx="23" cy="17.5" r="1.9"/><circle class="f-a thin" cx="9.5" cy="23" r="1.9"/><circle class="thin" cx="14" cy="23" r="1.9"/><circle class="thin" cx="18.5" cy="23" r="1.9"/>',
  /* 20 PB */ '<path d="M10.5 3l5.5 9.500L21.5 3"/><circle class="f-b" cx="16" cy="20.5" r="8.5"/><text class="t ink" x="16" y="23.5">PB</text>',
  /* 21 06:00 전 */ '<circle cx="16" cy="17" r="10.5"/><path d="M7 5.500L3.5 9M25 5.500L28.5 9"/><path d="M16 17V10"/><path class="s-a" d="M16 17v5.5"/>',
  /* 22 한라산 일출 */ '<path class="f-b" d="M9 16a7 7 0 0114 0z"/><path d="M16 3v3M6 7l2.2 2.200M26 7l-2.2 2.2"/><path class="f-cell" d="M2 28.500l10-13 4 4 4-4 10 13z"/>',
  /* 23 소정방 폭포 */ '<path d="M3.5 4.500h9V11M28.5 4.500h-9V11"/><path class="s-c" d="M12.5 4.500V21M16 4.500v19M19.5 4.500V21"/><path d="M4.5 27c2.6-2.6 5.2-2.6 7.7 0s5.1 2.6 7.6 0 5.1-2.6 7.7 0"/>',
  /* 24 200km */ '<path d="M5 22c0-2 .8-3 2-3.300l3-6.2 3 1c1 3 3 5 6 5.800l6 1.500c2 .5 3 1.7 3 3.200v1H5z"/><path class="s-a" d="M5 24.800h23"/><path d="M1.5 13.500H6M1 17.500h3.5"/>',
];
const icon = i => `<svg class="ic" viewBox="0 0 32 32" aria-hidden="true">${ICONS[i]}</svg>`;

const LINES = (() => {
  const L = [], a = .12, b = N - .12, r = [...Array(N).keys()];
  for (let y = 0; y < N; y++) L.push({ cells: r.map(x => y * N + x), x1: a, y1: y + .5, x2: b, y2: y + .5 });
  for (let x = 0; x < N; x++) L.push({ cells: r.map(y => y * N + x), x1: x + .5, y1: a, x2: x + .5, y2: b });
  L.push({ cells: r.map(k => k * N + k), x1: .2, y1: .2, x2: N - .2, y2: N - .2 });
  L.push({ cells: r.map(k => k * N + (N - 1 - k)), x1: N - .2, y1: .2, x2: .2, y2: N - .2 });
  return L;
})();

const STATUS_WORD = { pending: "확인 중", approved: "승인", rejected: "다시 올리기" };

const $ = (s, el = document) => el.querySelector(s);
const okContact = c => /^[0-9+ -]{9,20}$/.test(String(c).trim()) && String(c).replace(/\D/g, "").length >= 9;
const cssUrl = u => String(u).replace(/['"()\\\s]/g, c => encodeURIComponent(c) === c ? "%" + c.charCodeAt(0).toString(16) : encodeURIComponent(c));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

/* ---------- 저장소: Supabase 또는 미리보기(localStorage) ---------- */
const cfg = window.BINGO_CONFIG || {};
const LIVE = !!(cfg.supabaseUrl && cfg.supabaseKey && window.supabase);

function liveApi() {
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey);
  const BUCKET = "bingo-proofs", GPX_BUCKET = "seotbang-gpx";
  async function putThumb(path, blob, token) {
    const up = await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000", headers: { "x-bingo-token": token } });
    if (up.error && !/exists|Duplicate/i.test(up.error.message)) throw new Error(up.error.message);
  }
  async function putPhoto(path, blob, token) {
    const up = await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000", headers: { "x-bingo-token": token } });
    if (up.error) throw new Error("사진이 올라가지 않았습니다. " + up.error.message);
    try { await putThumb(path.replace(/\.jpg$/, "-t.jpg"), await shrink(blob, 400, 0.72), token); } catch { /* 미리보기는 없어도 원본으로 보인다 */ }
  }

  const rpc = async (fn, args) => {
    const { data, error } = await sb.rpc(fn, args);
    if (error) throw new Error(error.message);
    return data;
  };
  // 쿠폰은 목록 캐시와 분리한다. 새 탭을 여는 동안에도 클릭 기록은 마친다.
  async function couponRpc(fn, me) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 10000);
    try {
      const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/rpc/${fn}`, {
        method: "POST", headers: { apikey: cfg.supabaseKey, "Content-Type": "application/json" },
        cache: "no-store", signal: ctl.signal, keepalive: fn === "bingo_coupon_tap",
        body: JSON.stringify(me ? { p_token: me.token } : {}),
      });
      if (fn === "bingo_coupon_open" && res.status === 404) return false;
      if (!res.ok) {
        const { message } = await res.json();
        throw new Error(message);
      }
      if (fn !== "bingo_coupon_tap") return await res.json();
    } finally { clearTimeout(timer); }
  }
  return {
    rpc, // 1월 496 이벤트(event496.js)가 쓴다
    proofUrl: path => sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl,
    async putProof(path, blob, token) { try { await putThumb(path, blob, token); } catch (e) { throw new Error("캡처가 올라가지 않았습니다. " + e.message); } },
    couponOpen: me => couponRpc("bingo_coupon_open", me),
    coupon: me => couponRpc("bingo_coupon", me),
    couponTap: me => couponRpc("bingo_coupon_tap", me),
    async listPlayers() {
      const { data, error } = await sb.from("bingo_players").select("id,nickname,created_at").order("created_at");
      if (error) throw new Error(error.message);
      return data;
    },
    async listSubs() {
      const { data, error } = await sb.from("bingo_submissions")
        .select("id,player_id,cell,photo_path,status,reject_reason,created_at,reviewed_at").order("created_at");
      if (error) throw new Error(error.message);
      return data.map(s => ({ ...s, photo_url: sb.storage.from(BUCKET).getPublicUrl(s.photo_path).data.publicUrl }));
    },
    async join(nick, pass, contact) {
      const { data, error } = await sb.rpc("bingo_join", { p_nickname: nick, p_pass: pass, p_contact: contact });
      // 서버에 연락처 항목이 아직 없으면 연락처 없이 가입시킨다(나중에 두근에서 등록).
      if (error && error.code === "PGRST202") return rpc("bingo_join", { p_nickname: nick, p_pass: pass });
      if (error) throw new Error(error.message);
      return data;
    },
    myContact: me => rpc("bingo_my_contact", { p_token: me.token }),
    setContact: (me, contact) => rpc("bingo_set_contact", { p_token: me.token, p_contact: contact }),
    itemContact: (me, id) => rpc("bingo_item_contact", { p_token: me.token, p_item: id }),
    async login(nick, pass) {
      const r = await rpc("bingo_login", { p_nickname: nick, p_pass: pass });
      if (!r) throw new Error("닉네임이나 비밀번호가 맞지 않습니다");
      return r;
    },
    logout: token => rpc("bingo_logout", { p_token: token }),
    // 원본은 그대로 두고 목록용 작은 사진(-t.jpg)을 따로 올린다. 운영진 토큰이면 예전 사진의 미리보기도 만들 수 있다.
    putThumb,
    async submit(me, cell, blob) {
      const path = `${me.id}/${cell}-${Date.now()}.jpg`;
      await putPhoto(path, blob, me.token);
      await rpc("bingo_submit", { p_token: me.token, p_cell: cell, p_path: path });
    },
    cancel: (me, cell) => rpc("bingo_cancel", { p_token: me.token, p_cell: cell }),
    adminDeleteSub: (token, id) => rpc("bingo_admin_delete_sub", { p_token: token, p_sub: id }),
    async listItems() {
      const { data, error } = await sb.from("bingo_items")
        .select("*").order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data.map(i => ({ ...i, photo_url: sb.storage.from(BUCKET).getPublicUrl(i.photo_path).data.publicUrl }));
    },
    async listShots() {
      const { data, error } = await sb.from("bingo_shots").select("*").order("created_at");
      if (error) throw new Error(error.message);
      return data.map(x => ({ ...x, photo_url: sb.storage.from(BUCKET).getPublicUrl(x.photo_path).data.publicUrl }));
    },
    shotDelete: (token, id) => rpc("bingo_shot_delete", { p_token: token, p_shot: id }),
    async listQueue() {
      const { data, error } = await sb.from("bingo_item_queue").select("item_id,player_id,offer,created_at").order("created_at");
      if (error) throw new Error(error.message);
      return data;
    },
    async itemPost(me, d, blob) {
      const path = `${me.id}/90-${Date.now()}.jpg`;
      await putPhoto(path, blob, me.token);
      return rpc("bingo_item_post", { p_token: me.token, p_title: d.title, p_category: d.category, p_description: d.description, p_price: d.price, p_pickup: d.pickup, p_path: path, p_mode: d.mode, p_ends_at: d.ends_at || null, p_sale_rule: d.sale_rule || null });
    },
    itemEdit: (me, id, d) => rpc("bingo_item_edit", { p_token: me.token, p_item: id, p_title: d.title, p_category: d.category, p_description: d.description, p_price: d.price, p_pickup: d.pickup, p_sale_rule: d.sale_rule || null, p_ends_at: d.ends_at || null }),
    itemStatus: (me, id, status) => rpc("bingo_item_status", { p_token: me.token, p_item: id, p_status: status }),
    itemSell: (me, id, buyer) => rpc("bingo_item_sell", { p_token: me.token, p_item: id, p_buyer: buyer }),
    itemDelete: (token, id) => rpc("bingo_item_delete", { p_token: token, p_item: id }),
    queueJoin: (me, id, offer) => rpc("bingo_item_queue_join", { p_token: me.token, p_item: id, p_offer: offer }),
    queueLeave: (me, id) => rpc("bingo_item_queue_leave", { p_token: me.token, p_item: id }),
    adminIsSet: () => rpc("bingo_admin_is_set", {}),
    adminInit: pass => rpc("bingo_admin_init", { p_pass: pass }),
    async adminLogin(pass) {
      const t = await rpc("bingo_admin_login", { p_pass: pass });
      if (!t) throw new Error("운영진 비밀번호가 맞지 않습니다");
      return t;
    },
    adminCheck: token => rpc("bingo_admin_check", { p_token: token }),
    async adminDeletePlayer(token, pass, id) {
      if ((await rpc("bingo_admin_delete_player", { p_token: token, p_pass: pass, p_player: id })) !== "ok") throw new Error("운영진 비밀번호가 맞지 않습니다");
    },
    async adminReset(token, pass, scope) {
      if ((await rpc("bingo_admin_reset", { p_token: token, p_pass: pass, p_scope: scope })) !== "ok") throw new Error("운영진 비밀번호가 맞지 않습니다");
    },
    review: (token, id, status, reason) =>
      rpc("bingo_review", { p_token: token, p_submission: id, p_status: status, p_reason: reason || null }),
    // 카카오 로그인: 인가 코드는 Edge Function(kakao-login)이 카카오에 확인한다
    async kakaoEnter(code, redirect) {
      let r;
      try {
        r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/functions/v1/kakao-login`, {
          method: "POST", headers: { "content-type": "application/json", apikey: cfg.supabaseKey },
          body: JSON.stringify({ code, redirect_uri: redirect }),
        });
      } catch { throw new Error("카카오 로그인 확인에 실패했습니다. 잠시 뒤 다시 시도해 주십시오"); }
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "카카오 로그인 확인에 실패했습니다. 잠시 뒤 다시 시도해 주십시오");
      return j;
    },
    kakaoLink: (ticket, nick, pass) => rpc("bingo_kakao_link", { p_ticket: ticket, p_nickname: nick, p_pass: pass }),
    kakaoLinkCode: (ticket, nick, code) => rpc("bingo_kakao_link_code", { p_ticket: ticket, p_nickname: nick, p_code: code }),
    kakaoJoin: (ticket, nick, contact) => rpc("bingo_kakao_join", { p_ticket: ticket, p_nickname: nick, p_contact: contact }),
    adminUnlinked: token => rpc("bingo_admin_unlinked", { p_token: token }),
    adminLinkCode: (token, id) => rpc("bingo_admin_link_code", { p_token: token, p_player: id }),
    // 승인 요청 카톡 알림: 받는 사람 연결·목록·시험·삭제는 Edge Function(kakao-notify)이 한다
    async notify(action, d = {}) {
      let r;
      try {
        r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/functions/v1/kakao-notify`, {
          method: "POST", headers: { "content-type": "application/json", apikey: cfg.supabaseKey },
          body: JSON.stringify({ action, admin_token: state.adminToken, ...d }),
        });
      } catch { throw new Error("알림 서버에 닿지 못했습니다. 잠시 뒤 다시 시도해 주십시오"); }
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "알림 설정에 실패했습니다");
      return j;
    },
    // GPX: 목록에는 경로(track)를 빼고 받는다. 상세를 열 때 그 GPX 경로만 받는다.
    async listGpx() {
      const { data, error } = await sb.from("bingo_gpx")
        .select("id,player_id,title,area,distance_km,gain_m,surfaces,source,source_note,description,gpx_path,shape,status,removed_reason,removed_at,created_at")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data.map(g => {
        const gpx_url = sb.storage.from(GPX_BUCKET).getPublicUrl(g.gpx_path).data.publicUrl;
        return { ...g, distance_km: Number(g.distance_km), gpx_url, thumb_url: gpx_url.replace(/\.gpx$/, ".png") };
      });
    },
    async gpxTrack(id) {
      const { data, error } = await sb.from("bingo_gpx").select("track").eq("id", id).single();
      if (error) throw new Error(error.message);
      return data.track;
    },
    async gpxPost(me, d, gpxBlob, png) {
      const base = `${me.id}/g-${Date.now()}`, opt = type => ({ contentType: type, cacheControl: "31536000", headers: { "x-bingo-token": me.token } });
      const up = await sb.storage.from(GPX_BUCKET).upload(`${base}.gpx`, gpxBlob, opt("application/gpx+xml"));
      if (up.error) throw new Error("GPX 파일이 올라가지 않았습니다. " + up.error.message);
      if (png) await sb.storage.from(GPX_BUCKET).upload(`${base}.png`, png, opt("image/png")).catch(() => {}); // 미리보기 그림은 없어도 된다
      return rpc("bingo_gpx_post", { p_token: me.token, p_title: d.title, p_area: d.area, p_distance: d.distance, p_gain: d.gain, p_surfaces: d.surfaces,
        p_source: d.source, p_source_note: d.source_note, p_description: d.description, p_path: `${base}.gpx`, p_shape: d.shape, p_track: d.track });
    },
    gpxEdit: (me, id, d) => rpc("bingo_gpx_edit", { p_token: me.token, p_gpx: id, p_title: d.title, p_area: d.area, p_distance: d.distance, p_gain: d.gain,
      p_surfaces: d.surfaces, p_source: d.source, p_source_note: d.source_note, p_description: d.description }),
    gpxDelete: (me, id) => rpc("bingo_gpx_delete", { p_token: me.token, p_gpx: id }),
    gpxRemove: (token, id, reason) => rpc("bingo_gpx_remove", { p_token: token, p_gpx: id, p_reason: reason }),
    // 영상 제보: 유튜브 영상 id와 제목만 둔다
    async listFilms() {
      const { data, error } = await sb.from("bingo_films").select("id,player_id,video_id,title,status,created_at").order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data;
    },
    filmPost: (me, video, title) => rpc("bingo_film_post", { p_token: me.token, p_video: video, p_title: title }),
    filmDelete: (me, id) => rpc("bingo_film_delete", { p_token: me.token, p_film: id }),
    filmApprove: (token, id) => rpc("bingo_film_approve", { p_token: token, p_film: id }),
    filmRemove: (token, id) => rpc("bingo_film_remove", { p_token: token, p_film: id }),
    // 서트방 주민 가게: 누구나 보고, 운영진만 넣고 뺀다
    async listPlaces() {
      const { data, error } = await sb.from("bingo_places").select("id,name,category,address,lat,lng,kakao_id,note,people,created_at").order("name");
      if (error) throw new Error(error.message);
      return data;
    },
    placeAdd: (token, d) => rpc("bingo_place_add", { p_token: token, p_name: d.name, p_category: d.category, p_address: d.address, p_lat: d.lat, p_lng: d.lng, p_kakao_id: d.kakao_id || "", p_note: d.note || "" }),
    placeEdit: (token, id, d) => rpc("bingo_place_edit", { p_token: token, p_place: id, p_category: d.category, p_note: d.note, p_people: d.people }),
    placeRemove: (token, id) => rpc("bingo_place_remove", { p_token: token, p_place: id }),
    // 대회 캘린더: 누구나 보고, 운영진만 넣고 고치고 뺀다
    async listRaces() {
      const { data, error } = await sb.from("bingo_races").select("id,name,kind,region,place,race_start,race_end,reg_open,reg_close,reg_note,distances,url,reg_url,note").order("race_start", { ascending: true, nullsFirst: false });
      if (error) throw new Error(error.message);
      return data;
    },
    raceSave: (token, id, d) => rpc("bingo_race_save", { p_token: token, p_race: id || null, p_d: d }),
    raceRemove: (token, id) => rpc("bingo_race_remove", { p_token: token, p_race: id }),
  };
}

function demoApi() {
  const KEY = "stb-bingo-demo";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const db = Object.assign({ players: [], subs: [], admin: null, items: [], queue: [], shots: [], gpx: [], films: [], tickets: {}, codes: {} }, load());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* 용량 초과 시 화면에만 유지 */ } };
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2));
  const toDataUrl = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
  const auth = me => { if (!db.players.some(p => p.id === me.id && p.pass === me.token)) throw new Error("로그인이 풀렸습니다. 다시 들어와 주십시오"); };
  const preview = new URLSearchParams(location.search).get("coupon");
  const enabled = ["open", "empty", "error", "loading", "late", "wait", "ios", "life"].includes(preview);
  let failOnce = preview === "error";
  return {
    demo: { db, save, auth, uid, toDataUrl },
    async couponOpen(me) { return enabled && !(me && preview === "late"); },
    async coupon(me) {
      auth(me);
      if (!enabled) return { status: "closed" };
      if (failOnce) { failOnce = false; throw new Error(); }
      if (preview === "loading") await new Promise(resolve => setTimeout(resolve, 3000));
      if (preview === "late") return { status: "late" };
      const coupons = db.coupons ||= [];
      let mine = coupons.find(c => c.id === me.id);
      if (preview === "empty" || (!mine && coupons.length >= 100)) return { status: "empty" };
      if (!mine) {
        mine = { id: me.id, no: coupons.length + 1, opened_at: null };
        coupons.push(mine);
        save();
      }
      if (preview === "wait") return { status: "wait", no: mine.no };
      // 연습 기록에도 링크는 넣지 않는다.
      return { status: "ready", kind: preview === "life" ? "life" : "1m", ios: true, android: !["ios", "life"].includes(preview), no: mine.no, opened_at: mine.opened_at,
        link: `https://example.invalid/coupon#k=DEMO${String(mine.no).padStart(28, "0")}` };
    },
    async couponTap(me) {
      auth(me);
      const mine = db.coupons?.find(c => c.id === me.id);
      if (mine && !mine.opened_at) { mine.opened_at = new Date().toISOString(); save(); }
    },
    async listPlayers() { return db.players.map(({ id, nickname, created_at }) => ({ id, nickname, created_at })); },
    async listSubs() { return db.subs.map(s => ({ ...s })); },
    async myContact(me) { auth(me); return (db.players.find(p => p.id === me.id) || {}).contact || null; },
    async setContact(me, contact) { auth(me); if (!okContact(contact)) throw new Error("연락처를 다시 확인해 주십시오. 예: 010-1234-5678"); db.players.find(p => p.id === me.id).contact = contact.trim(); save(); },
    async itemContact(me, id) {
      const i = db.items.find(i => i.id === id); if (!i || i.status !== "done" || !i.buyer_id) return null;
      const other = me.id === i.player_id ? i.buyer_id : me.id === i.buyer_id ? i.player_id : null; if (!other) return null;
      const p = db.players.find(p => p.id === other); return p ? { nickname: p.nickname, contact: p.contact || null } : null;
    },
    async join(nick, pass, contact) {
      nick = nick.trim();
      if (contact && !okContact(contact)) throw new Error("연락처를 다시 확인해 주십시오. 예: 010-1234-5678");
      if (nick.length < 1 || nick.length > 12) throw new Error("닉네임은 1~12자여야 합니다");
      if (pass.length < 4) throw new Error("비밀번호는 4자 이상이어야 합니다");
      if (db.players.some(p => p.nickname === nick)) throw new Error('이미 있는 닉네임입니다. 본인이면 그 닉네임으로 다시 들어오면 됩니다');
      const p = { id: uid(), nickname: nick, pass, contact: contact ? contact.trim() : null, created_at: new Date().toISOString() };
      db.players.push(p); save(); return { id: p.id, token: pass };
    },
    async login(nick, pass) {
      const p = db.players.find(p => p.nickname === nick.trim() && p.pass === pass);
      if (!p) throw new Error("닉네임이나 비밀번호가 맞지 않습니다");
      return { id: p.id, token: pass };
    },
    async logout() {},
    async submit(me, cell, blob) {
      auth(me);
      const old = db.subs.find(s => s.player_id === me.id && s.cell === cell);
      if (old && old.status === "approved") throw new Error("이미 승인된 칸입니다");
      const photo_url = await toDataUrl(blob);
      db.subs = db.subs.filter(s => s !== old);
      db.subs.push({ id: uid(), player_id: me.id, cell, photo_url, status: "pending", reject_reason: null, created_at: new Date().toISOString() });
      save();
    },
    async cancel(me, cell) { auth(me); db.subs = db.subs.filter(s => !(s.player_id === me.id && s.cell === cell)); save(); },
    async adminDeleteSub(token, id) { if (!db.admin || db.admin !== token) throw new Error("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오"); db.subs = db.subs.filter(s => s.id !== id); save(); },
    async listItems() { return db.items.map(i => ({ ...i })); },
    async listShots() { return db.shots.map(x => ({ ...x })); },
    async shotDelete(token, id) {
      const x = db.shots.find(x => x.id === id); if (!x) return;
      if (!db.admin || db.admin !== token) throw new Error("운영진만 지울 수 있습니다");
      db.shots = db.shots.filter(s => s.id !== id); save();
    },
    async listQueue() { return db.queue.map(q => ({ ...q })); },
    async itemPost(me, d, blob) {
      auth(me);
      const id = uid(); db.items.push({ id, player_id: me.id, ...d, photo_url: await toDataUrl(blob), status: "open", created_at: new Date().toISOString() }); save(); return id;
    },
    async itemEdit(me, id, d) {
      auth(me); const i = db.items.find(i => i.id === id && i.player_id === me.id);
      if (!i) throw new Error("내가 올린 물건만 고칠 수 있습니다");
      if (i.status === "done") throw new Error("거래가 끝난 물건은 고칠 수 없습니다");
      if (i.mode === "auction" && d.price !== i.price && db.queue.some(q => q.item_id === id)) throw new Error("손 든 사람이 있어서 시작 가격은 바꿀 수 없습니다");
      if (i.mode !== "auction" && !d.sale_rule) throw new Error("줄 선 사람 중 누구에게 팔지 골라야 합니다");
      Object.assign(i, d, i.mode === "auction" ? { sale_rule: null } : { ends_at: null }); save();
    },
    async itemStatus(me, id, status) { auth(me); const i = db.items.find(i => i.id === id && i.player_id === me.id); if (!i) throw new Error("내가 올린 물건만 바꿀 수 있습니다"); i.status = status; if (status !== "done") i.buyer_id = null; save(); },
    async itemSell(me, id, buyer) {
      auth(me); const i = db.items.find(i => i.id === id && i.player_id === me.id);
      if (!i) throw new Error("내가 올린 물건만 바꿀 수 있습니다");
      if (!db.queue.some(q => q.item_id === id && q.player_id === buyer)) throw new Error("줄 선 사람 중에서만 고를 수 있습니다");
      i.status = "done"; i.buyer_id = buyer; save();
    },
    async itemDelete(token, id) {
      const i = db.items.find(i => i.id === id); if (!i) return;
      const owner = db.players.find(p => p.id === i.player_id);
      if (!(db.admin && db.admin === token) && !(owner && owner.pass === token)) throw new Error("내가 올린 물건만 지울 수 있습니다");
      db.items = db.items.filter(x => x.id !== id); db.queue = db.queue.filter(q => q.item_id !== id); save();
    },
    async queueJoin(me, id, offer) {
      auth(me); const i = db.items.find(i => i.id === id);
      if (!i) throw new Error("없는 물건입니다");
      if (i.player_id === me.id) throw new Error("내가 올린 물건에는 줄을 설 수 없습니다");
      if (i.status === "done") throw new Error("거래가 끝난 물건입니다");
      if (isClosed(i)) throw new Error("입찰이 마감됐습니다");
      if (offer != null && offer > 1000000000) throw new Error("가격은 10억 원까지만 부를 수 있습니다");
      if (i.mode === "auction" && (offer == null || offer < i.price)) throw new Error("시작 가격 이상으로 불러야 합니다");
      if (i.mode !== "auction") offer = null;
      const mine = db.queue.find(q => q.item_id === id && q.player_id === me.id);
      if (mine) mine.offer = offer; else db.queue.push({ item_id: id, player_id: me.id, offer, created_at: new Date().toISOString() });
      save();
    },
    async queueLeave(me, id) { auth(me); const i = db.items.find(i => i.id === id); if (i && isClosed(i)) throw new Error("마감된 경매에서는 손을 내릴 수 없습니다"); db.queue = db.queue.filter(q => !(q.item_id === id && q.player_id === me.id)); save(); },
    async adminIsSet() { return !!db.admin; },
    async adminInit(pass) {
      if (pass.length < 10) throw new Error("운영진 비밀번호는 10자 이상이어야 합니다");
      if (db.admin) throw new Error("운영진 비밀번호는 이미 정해져 있습니다");
      db.admin = pass; save(); return pass;
    },
    async adminLogin(pass) { if (db.admin !== pass) throw new Error("운영진 비밀번호가 맞지 않습니다"); return pass; },
    async adminCheck(token) { return !!db.admin && db.admin === token; },
    async adminDeletePlayer(token, pass, id) {
      if (db.admin !== token) throw new Error("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오");
      if (db.admin !== pass) throw new Error("운영진 비밀번호가 맞지 않습니다");
      const items = db.items.filter(i => i.player_id === id).map(i => i.id);
      db.players = db.players.filter(p => p.id !== id); db.subs = db.subs.filter(s => s.player_id !== id);
      db.items = db.items.filter(i => i.player_id !== id); db.queue = db.queue.filter(q => q.player_id !== id && !items.includes(q.item_id));
      db.items.forEach(i => { if (i.buyer_id === id) i.buyer_id = null; }); save();
    },
    async adminReset(token, pass, scope) {
      if (db.admin !== token) throw new Error("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오");
      if (db.admin !== pass) throw new Error("운영진 비밀번호가 맞지 않습니다");
      if (scope === "bingo" || scope === "all") db.subs = [];
      if (scope === "dugeun" || scope === "all") { db.items = []; db.queue = []; }
      if (scope === "shot" || scope === "all") db.shots = [];
      if (scope === "all") db.players = [];
      save();
    },
    // 카카오 로그인 흉내: 이 기기마다 카카오 번호 하나
    async kakaoEnter() {
      let kid = localStorage.getItem("stb-demo-kakao");
      if (!kid) { kid = String(Math.floor(Math.random() * 1e9)); localStorage.setItem("stb-demo-kakao", kid); }
      const p = db.players.find(p => p.kakao_id === kid);
      if (p) return { linked: true, id: p.id, nickname: p.nickname, token: p.pass };
      const t = uid(); db.tickets[t] = kid; save();
      return { linked: false, ticket: t, name: "미리보기" };
    },
    async kakaoLink(t, nick, pass) {
      if (!db.tickets[t]) throw new Error("카카오 로그인 시간이 지났습니다. 카카오로 다시 시작해 주십시오");
      const p = db.players.find(p => p.nickname === nick.trim() && p.pass === pass);
      if (!p) throw new Error("닉네임이나 비밀번호가 맞지 않습니다");
      if (p.kakao_id) throw new Error("이 닉네임은 이미 다른 카카오 계정과 연결돼 있습니다. 운영진에게 알려 주십시오");
      p.kakao_id = db.tickets[t]; delete db.tickets[t]; save();
      return { id: p.id, nickname: p.nickname, token: p.pass };
    },
    async kakaoLinkCode(t, nick, code) {
      if (!db.tickets[t]) throw new Error("카카오 로그인 시간이 지났습니다. 카카오로 다시 시작해 주십시오");
      const p = db.players.find(p => p.nickname === nick.trim());
      if (!p || db.codes[p.id] !== code) throw new Error("닉네임이나 연결 코드가 맞지 않습니다. 코드는 24시간 동안만 쓸 수 있습니다");
      p.kakao_id = db.tickets[t]; delete db.tickets[t]; delete db.codes[p.id]; save();
      return { id: p.id, nickname: p.nickname, token: p.pass };
    },
    async kakaoJoin(t, nick, contact) {
      if (!db.tickets[t]) throw new Error("카카오 로그인 시간이 지났습니다. 카카오로 다시 시작해 주십시오");
      nick = nick.trim();
      if (nick.length < 1 || nick.length > 12) throw new Error("닉네임은 1~12자여야 합니다");
      if (!okContact(contact)) throw new Error("연락처를 다시 확인해 주십시오. 예: 010-1234-5678");
      if (db.players.some(p => p.nickname === nick)) throw new Error('이미 있는 닉네임입니다. 내 닉네임이면 "원래 쓰던 닉네임이 있어요"로 연결해 주십시오');
      const p = { id: uid(), nickname: nick, pass: uid(), contact: contact.trim(), kakao_id: db.tickets[t], created_at: new Date().toISOString() };
      delete db.tickets[t]; db.players.push(p); save();
      return { id: p.id, nickname: p.nickname, token: p.pass };
    },
    async notify() { throw new Error("미리보기 모드에서는 카톡 알림을 쓸 수 없습니다"); },
    async adminUnlinked(token) { if (db.admin !== token) throw new Error("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오"); return db.players.filter(p => !p.kakao_id).map(p => p.id); },
    async adminLinkCode(token, id) {
      if (db.admin !== token) throw new Error("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오");
      const code = String(Math.floor(Math.random() * 1e6)).padStart(6, "0"); db.codes[id] = code; save(); return code;
    },
    async listGpx() { return db.gpx.map(({ track, ...g }) => ({ ...g })); },
    async gpxTrack(id) { return (db.gpx.find(g => g.id === id) || {}).track || null; },
    async gpxPost(me, d, gpxBlob, png) {
      auth(me);
      const text = await gpxBlob.text();
      const g = { id: uid(), player_id: me.id, title: d.title, area: d.area, distance_km: Math.round(d.distance * 100) / 100, gain_m: d.gain, surfaces: d.surfaces,
        source: d.source, source_note: d.source === "custom" ? d.source_note : "", description: d.description, shape: d.shape, track: d.track, status: "open",
        gpx_url: text.length < 400000 ? "data:application/gpx+xml;base64," + btoa(unescape(encodeURIComponent(text))) : null,
        thumb_url: png ? await toDataUrl(png) : null, created_at: new Date().toISOString() };
      db.gpx.unshift(g); save(); return g.id;
    },
    async gpxEdit(me, id, d) {
      auth(me); const g = db.gpx.find(g => g.id === id && g.player_id === me.id && g.status === "open");
      if (!g) throw new Error("내가 올린 GPX만 고칠 수 있습니다");
      Object.assign(g, { title: d.title, area: d.area, distance_km: Math.round(d.distance * 100) / 100, gain_m: d.gain, surfaces: d.surfaces, source: d.source, source_note: d.source === "custom" ? d.source_note : "", description: d.description }); save();
    },
    async gpxDelete(me, id) { auth(me); const n = db.gpx.length; db.gpx = db.gpx.filter(g => !(g.id === id && g.player_id === me.id)); if (db.gpx.length === n) throw new Error("내가 올린 GPX만 지울 수 있습니다"); save(); },
    async listFilms() { return [...db.films]; },
    async filmPost(me, video, title) {
      auth(me);
      if (db.films.some(f => f.video_id === video)) throw new Error("이미 올라온 영상입니다");
      const f = { id: uid(), player_id: me.id, video_id: video, title, status: "pending", created_at: new Date().toISOString() };
      db.films.unshift(f); save(); return f.id;
    },
    async filmDelete(me, id) { auth(me); const n = db.films.length; db.films = db.films.filter(f => !(f.id === id && f.player_id === me.id)); if (db.films.length === n) throw new Error("내가 제보한 영상만 지울 수 있습니다"); save(); },
    async filmApprove(token, id) { if (db.admin !== token) throw new Error("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오"); const f = db.films.find(f => f.id === id); if (f) f.status = "approved"; save(); },
    async filmRemove(token, id) { if (db.admin !== token) throw new Error("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오"); db.films = db.films.filter(f => f.id !== id); save(); },
    async listPlaces() { return [...(db.places || [])].sort((a, b) => a.name.localeCompare(b.name, "ko")); },
    async listRaces() { return [...(db.races || [])]; },
    async raceSave(token, id, d) {
      if (db.admin !== token) throw new Error("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오");
      db.races = db.races || [];
      const r = id ? db.races.find(r => r.id === id) : { id: uid() };
      if (!r) throw new Error("없는 대회입니다");
      Object.assign(r, d, { url: d.url || null, reg_url: d.reg_url || null });
      if (!id) db.races.push(r);
      save(); return r.id;
    },
    async raceRemove(token, id) { if (db.admin !== token) throw new Error("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오"); db.races = (db.races || []).filter(r => r.id !== id); save(); },
    async placeAdd(token, d) {
      if (db.admin !== token) throw new Error("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오");
      db.places = db.places || [];
      if (d.kakao_id && db.places.some(p => p.kakao_id === d.kakao_id)) throw new Error("이미 넣은 가게입니다");
      const p = { id: uid(), name: d.name, category: d.category || "", address: d.address || "", lat: d.lat, lng: d.lng, kakao_id: d.kakao_id || null, note: d.note || "", created_at: new Date().toISOString() };
      db.places.push(p); save(); return p.id;
    },
    async placeEdit(token, id, d) { if (db.admin !== token) throw new Error("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오"); const p = (db.places || []).find(p => p.id === id); if (p) Object.assign(p, { category: d.category ?? p.category, note: d.note ?? p.note, people: d.people ?? p.people ?? "" }); save(); },
    async placeRemove(token, id) { if (db.admin !== token) throw new Error("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오"); db.places = (db.places || []).filter(p => p.id !== id); save(); },
    async gpxRemove(token, id, reason) {
      if (db.admin !== token) throw new Error("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오");
      const g = db.gpx.find(g => g.id === id && g.status === "open"); if (!g) throw new Error("없는 GPX이거나 이미 내려간 GPX입니다");
      Object.assign(g, { status: "removed", removed_reason: reason, removed_at: new Date().toISOString(), shape: [[0, 0], [0, 0]], track: null }); save();
    },
    async review(pass, id, status, reason) {
      if (db.admin !== pass) throw new Error("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오");
      const s = db.subs.find(s => s.id === id); if (!s) return;
      s.status = status; s.reject_reason = status === "pending" ? null : (reason || null); s.reviewed_at = status === "pending" ? null : new Date().toISOString(); save();
    },
  };
}

const api = LIVE ? liveApi() : demoApi();

/* ---------- 상태 ---------- */
let LV = null; // 개인 페이지·레벨·아바타·댓글(level.js). 파일을 안 부르면 없는 것과 같다
let E496 = null; // 1월 496 이벤트(event496.js). 파일을 안 부르면 없는 것과 같다
const ME_KEY = "stb-bingo-me";
const state = {
  players: [], subs: [], items: [], queue: [], gpx: [], films: [], places: [], races: [], raceFilter: "", racePast: false, raceView: localStorage.getItem("stb-race-view") === "list" ? "list" : "cal", raceMonth: "", raceDay: "", raceSlide: "", showPlaces: localStorage.getItem("stb-places-off") !== "1", showCourses: localStorage.getItem("stb-courses-off") !== "1", walk: [], cat: "", gpxDist: "", gpxSort: "new", kakao: null, unlinked: null, myContact: undefined,
  me: (() => { try { const m = JSON.parse(localStorage.getItem(ME_KEY)); return m && m.token ? m : null; } catch { return null; } })(),
  adminToken: sessionStorage.getItem("stb-bingo-admin") || "",
  adminFilter: "pending", adminTab: "review",
  drawn: new Set(), // 이미 그어진 줄(다시 그리는 애니메이션 방지)
};
const setMe = me => { state.me = me; state.myContact = undefined; me ? localStorage.setItem(ME_KEY, JSON.stringify(me)) : localStorage.removeItem(ME_KEY); };

// 마지막으로 받은 목록을 기기에 남겨 두고, 다음에 열 때 먼저 그려서 빈 화면 시간을 없앤다.
const CACHE_KEY = "stb-cache-v1";
let lastSig = "";
function loadCache() {
  if (!LIVE) return false;
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (!c || !Array.isArray(c.players)) return false;
    Object.assign(state, { players: c.players, subs: c.subs || [], items: c.items || [], queue: c.queue || [], shots: c.shots || [], gpx: c.gpx || [], films: c.films || [], places: c.places || [], races: c.races || [], e496: c.e496 || null, lv: c.lv || null });
    lastSig = c.sig || "";
    return true;
  } catch { return false; }
}
async function refresh() {
  const [players, subs, items, queue, shots, gpx, films, places, races, e496, lv] = await Promise.all([api.listPlayers(), api.listSubs(), api.listItems().catch(() => []), api.listQueue().catch(() => []), api.listShots().catch(() => []), api.listGpx().catch(() => state.gpx || []), api.listFilms().catch(() => state.films || []), api.listPlaces().catch(() => state.places || []), api.listRaces().catch(() => state.races || []), E496 && E496.on() ? E496.list().catch(() => state.e496 || null) : null, LV ? LV.list().catch(() => state.lv || null) : null]);
  // 이미 받아 둔 GPX 경로(track)는 그대로 쓴다
  const tracks = new Map((state.gpx || []).filter(g => g.track).map(g => [g.id, g.track]));
  gpx.forEach(g => { if (!g.track && tracks.has(g.id)) g.track = tracks.get(g.id); });
  state.players = players; state.subs = subs; state.items = items; state.queue = queue; state.shots = shots; state.gpx = gpx; state.films = films; state.places = places; state.races = races; state.e496 = e496; state.lv = lv;
  state.walk = state.walk.filter(id => places.some(p => p.id === id));
  if (state.me && !players.some(p => p.id === state.me.id)) setMe(null);
  const data = { players, subs, items, queue, shots, gpx: gpx.map(({ track, ...g }) => g), films, places, races, e496, lv }, sig = JSON.stringify(data);
  const changed = sig !== lastSig; lastSig = sig;
  if (LIVE && changed) { try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ...data, sig })); } catch { /* 저장 공간 부족 */ } }
  return changed;
}
// 화면은 바로 그리고, 새 목록은 뒤에서 받아 바뀐 게 있을 때만 다시 그린다(열린 창이 없을 때).
async function refreshQuietly() {
  // 화면 안 입력칸에 글을 쓰는 중이면 다시 그리지 않는다(쓰던 글이 지워지지 않게)
  const typing = () => { const a = document.activeElement; return !!a && !!a.closest("#app") && a.matches("input, textarea, select"); };
  try { if ((await refresh()) && !$("#dlg").open && !typing()) route(true); updateBell(); } catch { /* 다음에 다시 */ }
}
// 화면을 켜 둔 동안 2분마다 새 소식을 확인한다
setInterval(() => { if (!document.hidden && (state.me || state.adminToken)) refreshQuietly(); }, 120000);
document.addEventListener("visibilitychange", () => { if (!document.hidden && (state.me || state.adminToken)) refreshQuietly(); });

// 다시 그려도 옆으로 넘겨 둔 줄(배너, 사진, 칩)은 그 자리에 둔다
const SIDE_ROWS = ".hc-track, .films-track, .chips";
function keepSide(draw) {
  const was = [...document.querySelectorAll(SIDE_ROWS)].map(e => e.scrollLeft);
  draw();
  document.querySelectorAll(SIDE_ROWS).forEach((e, i) => { if (was[i]) { e.style.scrollBehavior = "auto"; e.scrollLeft = was[i]; e.style.scrollBehavior = ""; } });
}
// 칩을 눌러 다시 그린 뒤: 고른 칩이 화면 안에 다 보이게 한다
function redrawChips(draw) {
  keepSide(draw);
  const row = $(".chips"), on = row && row.querySelector("[aria-selected=true]");
  if (!on) return;
  const a = on.getBoundingClientRect(), b = row.getBoundingClientRect();
  if (a.left < b.left + 16) row.scrollLeft -= b.left + 16 - a.left;
  else if (a.right > b.right - 16) row.scrollLeft += a.right - b.right + 16;
  on.focus({ preventScroll: true });
}

const subsOf = pid => { const m = {}; for (const s of state.subs) if (s.player_id === pid && s.cell >= BASE && s.cell < BASE + CELLS.length) m[s.cell - BASE] = s; return m; };
function score(pid) {
  const m = subsOf(pid);
  const done = new Set(Object.keys(m).filter(k => m[k].status === "approved").map(Number));
  const lines = LINES.map((l, i) => l.cells.every(c => done.has(c)) ? i : -1).filter(i => i >= 0);
  return { done, lines };
}

/* ---------- 공통 UI ---------- */
let toastTimer;
function toast(msg, bad) {
  let t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = msg; t.className = "show" + (bad ? " bad" : "");
  // 열린 창(모달) 위에도 보이도록 맨 위 층으로 올린다.
  if (t.showPopover) { t.setAttribute("popover", "manual"); try { t.hidePopover(); } catch { /* 닫힌 상태 */ } t.showPopover(); }
  else { const dlg = $("#dlg"); (dlg.open ? dlg : document.body).appendChild(t); }
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.className = ""), 3600);
}
async function busy(btn, fn) {
  if (btn) btn.disabled = true;
  try { return await fn(); }
  catch (e) {
    const msg = e.message || "문제가 생겼습니다. 잠시 뒤 다시 시도해 주십시오";
    toast(msg, true);
    if (msg.startsWith("로그인이 풀렸")) { setMe(null); $("#dlg").close(); location.hash = "#/"; route(); }
    if (msg.startsWith("운영진 로그인이 풀렸")) { state.adminToken = ""; sessionStorage.removeItem("stb-bingo-admin"); $("#dlg").close(); route(); }
  }
  finally { if (btn) btn.disabled = false; }
}

// 그 밖의 선 아이콘도 Lucide (external-link, key-round, eye, camera, map-pin, share), ISC 라이선스
const EXT = '<svg class="ext" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>';
// 탭 아이콘: Lucide (house, grid-3x3, camera, heart), ISC 라이선스
const TAB_HOME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.5V15a2.5 2.5 0 0 1 5 0v5.500"/></svg>';
const TAB_BINGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="3.500" width="17" height="17" rx="4"/><g class="dots"><circle cx="8.500" cy="8.500" r="1"/><circle cx="12" cy="8.500" r="1"/><circle cx="15.500" cy="8.500" r="1"/><circle cx="8.500" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="15.500" cy="12" r="1"/><circle cx="8.500" cy="15.500" r="1"/><circle cx="12" cy="15.500" r="1"/><circle cx="15.500" cy="15.500" r="1"/></g></svg>';
const TAB_SHOT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.500V7a3 3 0 0 1 3-3h1.500M15.500 4H17a3 3 0 0 1 3 3v1.500M20 15.500V17a3 3 0 0 1-3 3h-1.500M8.500 20H7a3 3 0 0 1-3-3v-1.500"/><circle cx="12" cy="12" r="3.500"/></svg>';
const TAB_DG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500 4.800 13.400a4.900 4.900 0 0 1 7-6.900l.2.2.2-.2a4.900 4.900 0 0 1 7 6.900z"/><path d="M7.500 12h2.300l1.400-2.300 1.800 4.300 1.300-2h2.200"/></svg>';
// 묶음 탭 아이콘: Lucide (sparkles, mountain), ISC 라이선스
const TAB_EVENT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4M22 5h-4"/></svg>';
const TAB_RUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>';
// 아래 탭 묶음: 이벤트 = 빙고·사진첩, 러닝 = 대회·GPX
// 1월은 빙고 대신 496 이벤트, 2월 첫 주는 빙고 다음에 496 결과, 그 뒤로는 빙고만(날짜는 event496.js)
const GROUPS = {
  get event() {
    const b = ["bingo", "미션 빙고"], e = ["496", "1월 496"], s = ["shot", "사진첩"];
    return !E496 || !E496.on() ? [b, s] : E496.bingoOff() ? [e, s] : E496.main() ? [e, b, s] : [b, e, s];
  },
  run: [["race", "대회"], ["gpx", "GPX"]],
};
const groupOf = sec => Object.keys(GROUPS).find(g => GROUPS[g].some(([k]) => k === sec)) || (sec === "bingo" ? "event" : "");
function lastIn(g) {
  let k = ""; try { k = localStorage.getItem("stb-last-" + g) || ""; } catch { /* 못 읽음 */ }
  return GROUPS[g].some(([x]) => x === k) ? k : GROUPS[g][0][0];
}
// 두근은 "파는 중"(예약 포함)과 "거래 끝"으로 나눈다. 주소는 #/dugeun, #/dugeun/done
const dgHref = () => "#/dugeun" + (state.dgDone ? "/done" : "");
function readDgTab() {
  const id = location.hash.replace(/^#\/?dugeun\/?/, ""), was = !!state.dgDone;
  const it = (state.items || []).find(i => i.id === id);
  if (!id || id === "done") state.dgDone = id === "done";
  else if (it) state.dgDone = it.status === "done"; // 물건 주소로 바로 왔으면 그 물건이 있는 칸
  if (was !== !!state.dgDone) state.cat = ""; // 칸을 바꾸면 카테고리는 전체부터
}
function dgTabs() {
  const all = state.items || [], done = all.filter(i => i.status === "done").length;
  const n = v => (all.length ? ` ${v}` : "");
  return [["dugeun", `파는 중${n(all.length - done)}`], ["dugeun/done", `거래 끝${n(done)}`]];
}
// 묶음 안에서 칸을 오가는 알약 버튼(머리 위). 두근도 같은 자리에 두어 머리 카드 높이를 맞춘다
function renderSubnav(sec, grp) {
  const el = $("#subnav"); if (!el) return;
  if (sec === "dugeun") { grp = "dugeun"; sec = state.dgDone ? "dugeun/done" : "dugeun"; }
  if (!grp) { el.hidden = true; el.innerHTML = ""; el.dataset.g = ""; return; }
  const items = grp === "dugeun" ? dgTabs() : GROUPS[grp];
  const sig = grp + items.length + items[0][0];
  if (el.dataset.g !== sig) {
    el.innerHTML = `<span class="sub-ind" aria-hidden="true"></span>` + items.map(([k, t]) => `<a href="#/${k}" data-k="${k}">${t}</a>`).join("");
    el.style.setProperty("--n", items.length);
    el.dataset.g = sig; el.classList.add("still");
  }
  el.hidden = false;
  if (grp === "dugeun") el.querySelectorAll("a").forEach((a, i) => (a.textContent = items[i][1])); // 개수는 그때그때
  el.setAttribute("aria-label", { event: "이벤트", run: "러닝", dugeun: "두근" }[grp]);
  const at = items.findIndex(([k]) => k === sec);
  el.style.setProperty("--i", Math.max(0, at)); el.classList.toggle("no-ind", at < 0);
  el.querySelectorAll("a").forEach(a => { const on = a.dataset.k === sec; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  requestAnimationFrame(() => el.classList.remove("still"));
}
function currentSection() {
  const h = location.hash.replace(/^#\/?/, "");
  if (!h || h === "coupon") return "home";
  if (LV && (h === "people" || h.startsWith("u/"))) return "me"; // 개인 페이지는 어느 탭에도 안 속한다
  if (h === "bingo" || h === "all" || h.startsWith("u/")) return "bingo";
  if (h === "496" || h.startsWith("496/")) return "496";
  if (h.startsWith("shot")) return "shot";
  if (h.startsWith("dugeun")) return "dugeun";
  if (h.startsWith("gpx")) return "gpx";
  if (h.startsWith("race")) return "race";
  return "";
}
// 첫 목록을 받기 전에 보여 줄 뼈대 화면
function skeleton() {
  const sec = currentSection(), bar = w => `<span class="sk sk-line" style="width:${w}"></span>`;
  const head = `<div class="sk-card sk-head">${bar("40%")}${bar("70%")}${bar("30%")}</div>`;
  let body;
  if (sec === "bingo") body = `<div class="sk-grid">${'<span class="sk"></span>'.repeat(N * N)}</div>`;
  else if (sec === "shot" || sec === "dugeun" || sec === "gpx") body = `<div class="sk-cards">${'<span class="sk-item"><span class="sk sk-photo"></span><span class="sk sk-line" style="width:80%"></span><span class="sk sk-line" style="width:50%"></span></span>'.repeat(4)}</div>`;
  else body = `<div class="sk-card sk-bib"><span class="sk sk-num"></span>${bar("55%")}${bar("75%")}</div>${'<div class="sk-card sk-ticket"><span class="sk sk-ic"></span><span class="sk-col">' + bar("45%") + bar("80%") + '</span></div>'.repeat(3)}`;
  $("#app").innerHTML = `<div class="skel" aria-busy="true" aria-label="불러오는 중">${sec === "home" || !sec ? "" : head}${body}</div>`;
}
// 내려가면 헤더 색이 바뀐다
// 휴대폰 아래 탭은 아래로 스크롤하면 작아지고, 위로 올리거나 맨 위에 오면 돌아온다
let tabY = scrollY; // 방향이 마지막으로 바뀐 자리
const onScroll = () => {
  document.body.classList.toggle("scrolled", scrollY > 8);
  const bar = $("#tabbar"), y = scrollY, mini = bar.classList.contains("tab-min");
  if (y < 48) { tabY = Math.max(0, y); bar.classList.remove("tab-min"); return; }
  // 맨 아래에서 튕기거나 주소창 크기가 바뀌어 조금 올라가는 것은 위로 올린 것으로 치지 않는다
  if (y < tabY && y >= document.documentElement.scrollHeight - innerHeight - 2) { tabY = y; return; }
  if (mini ? y > tabY : y < tabY) tabY = y; // 같은 방향으로 계속 가는 중
  else if (Math.abs(y - tabY) > 12) { bar.classList.toggle("tab-min", !mini); tabY = y; } // 12px 넘게 움직였을 때만(손떨림 무시)
};
addEventListener("scroll", onScroll, { passive: true });
$("#tabbar").addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) $("#tabbar").classList.remove("tab-min"); });
onScroll();
// 사진은 다 받아진 뒤 부드럽게 나타나게
document.addEventListener("load", e => { const t = e.target; if (t && t.tagName === "IMG" && t.classList.contains("ph")) t.classList.add("in"); }, true);

/* ---------- 알림: 사이트 안에서만. 읽은 것은 이 기기에 기억한다 ---------- */
// 아이콘: Lucide "bell" (ISC)
const BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/></svg>';
const NOTI_KEY = "stb-noti-seen";
const ago = t => {
  const m = Math.floor((Date.now() - new Date(t).getTime()) / 60000);
  return m < 1 ? "방금" : m < 60 ? `${m}분 전` : m < 1440 ? `${Math.floor(m / 60)}시간 전` : `${Math.floor(m / 1440)}일 전`;
};
function notis() {
  const out = [], me = state.me && state.me.id, add = (key, t, text, href) => t && out.push({ key, t, text, href });
  const itemOf = id => (state.items || []).find(i => i.id === id);
  if (me) {
    (state.subs || []).filter(x => x.player_id === me && x.status !== "pending" && x.reviewed_at).forEach(x =>
      add(`sub:${x.id}:${x.status}`, x.reviewed_at, x.status === "approved" ? `${cellName(x.cell)} 인증이 승인됐습니다${x.reject_reason ? `. ${x.reject_reason}` : ""}` : `${cellName(x.cell)} 인증이 반려됐습니다${x.reject_reason ? `. ${x.reject_reason}` : ""}`, `#/u/${me}/bingo`));
    (state.queue || []).forEach(q => {
      const it = itemOf(q.item_id); if (!it || q.player_id === me) return;
      if (it.player_id === me) add(`q:${q.item_id}:${q.player_id}`, q.created_at, isAuction(it) ? `${nickOf(q.player_id)} 님이 ${it.title}에 손들었습니다` : `${nickOf(q.player_id)} 님이 ${it.title}에 줄을 섰습니다`, `#/dugeun/${it.id}`);
      const mine = isAuction(it) && (state.queue || []).find(m => m.item_id === it.id && m.player_id === me);
      if (mine && (q.offer || 0) > (mine.offer || 0) && q.created_at > mine.created_at) add(`up:${it.id}:${q.player_id}:${q.offer}`, q.created_at, `${it.title}에 더 높은 가격 ${won(q.offer)}이 나왔습니다`, `#/dugeun/${it.id}`);
    });
    (state.items || []).filter(i => i.status === "done" && i.buyer_id === me).forEach(i => add(`buy:${i.id}`, i.created_at, `${i.title}을 사게 됐습니다. 판매자 연락처를 확인해 주십시오`, `#/dugeun/${i.id}`));
    (state.gpx || []).filter(g => g.player_id === me && g.status === "removed").forEach(g => add(`gpx-rm:${g.id}`, g.removed_at, `GPX "${g.title}"를 운영진이 내렸습니다. 사유: ${g.removed_reason || "적지 않음"}`, "#/gpx"));
  }
  if (LV) LV.notis(add);
  if (state.adminToken) {
    (state.subs || []).filter(x => x.status === "pending").forEach(x => add(`a-sub:${x.id}:${x.created_at}`, x.created_at, `[운영] ${nickOf(x.player_id)} 님 ${cellName(x.cell)} 인증이 승인을 기다립니다`, "#/admin"));
    (state.players || []).forEach(p => add(`a-p:${p.id}`, p.created_at, `[운영] ${p.nickname} 님이 가입했습니다`, `#/u/${p.id}`));
    (state.items || []).forEach(i => add(`a-i:${i.id}`, i.created_at, `[운영] ${nickOf(i.player_id)} 님이 두근에 ${i.title}을 올렸습니다`, `#/dugeun/${i.id}`));
    (state.gpx || []).filter(g => g.status === "open").forEach(g => add(`a-g:${g.id}`, g.created_at, `[운영] ${nickOf(g.player_id)} 님이 GPX ${g.title}를 올렸습니다`, `#/gpx/${g.id}`));
  }
  return out.sort((a, b) => (a.t < b.t ? 1 : -1)).slice(0, 60);
}
function notiSeen() {
  let s = null; try { s = JSON.parse(localStorage.getItem(NOTI_KEY)); } catch { /* 처음 */ }
  if (!s && !(state.players || []).length) return new Set(); // 아직 불러오기 전
  if (!s) { // 처음 쓰는 기기: 사흘보다 오래된 일은 읽은 것으로
    const cut = new Date(Date.now() - 3 * 86400000).toISOString();
    s = notis().filter(n => n.t < cut).map(n => n.key); notiSave(s);
  }
  return new Set(s);
}
function notiSave(keys) { try { localStorage.setItem(NOTI_KEY, JSON.stringify([...keys].slice(-400))); } catch { /* 저장 못 함 */ } }
function updateBell() {
  const b = $("#bell"); if (!b) return;
  const seen = notiSeen(), n = notis().filter(x => !seen.has(x.key)).length, dot = $(".bell-dot", b);
  dot.hidden = !n; dot.textContent = n > 9 ? "9+" : n;
  b.setAttribute("aria-label", n ? `알림 ${n}개 새로 옴` : "알림");
}
function openNotis() {
  const dlg = $("#dlg"), list = notis(), seen = notiSeen();
  dlg.innerHTML = `<div class="sheet noti-sheet">
    <button type="button" class="close" id="noti-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <h2>알림</h2>
    ${list.length ? `<ul class="noti-list">${list.map(n => `<li><a href="${esc(n.href)}" class="${seen.has(n.key) ? "" : "new"}"><span>${esc(n.text)}</span><small>${ago(n.t)}</small></a></li>`).join("")}</ul>`
      : `<p class="empty">아직 알림이 없습니다.</p>`}
  </div>`;
  $("#noti-close").onclick = () => dlg.close();
  dlg.querySelectorAll(".noti-list a").forEach(a => (a.onclick = () => dlg.close()));
  notiSave(new Set([...seen, ...list.map(n => n.key)]));
  if (!dlg.open) dlg.showModal();
  updateBell();
}

function renderNav() {
  const KEY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/></svg>';
  const admin = "";
  const sec = currentSection();
  const link = (h, k, t) => `<a href="${h}" class="nav-sec${sec === k ? " on" : ""}"${sec === k ? ' aria-current="page"' : ""}>${t}</a>`;
  // 섹션은 넷으로 묶는다: 홈 · 이벤트(빙고·사진첩) · 러닝(대회·GPX) · 두근. 주소(#/bingo 등)는 그대로.
  const grp = groupOf(sec);
  if (grp) try { localStorage.setItem("stb-last-" + grp, sec); } catch { /* 저장 못 함 */ }
  const gHref = g => "#/" + lastIn(g);
  const glink = (g, t) => `<a href="${gHref(g)}" class="nav-sec${grp === g ? " on" : ""}"${grp === g ? ' aria-current="page"' : ""}>${t}</a>`;
  const links = glink("event", "이벤트") + glink("run", "러닝") + link("#/dugeun", "dugeun", "두근");
  const bell = state.me || state.adminToken ? `<button type="button" class="nav-bell" id="bell" aria-label="알림">${BELL}<span class="bell-dot" hidden></span></button>` : "";
  const who = state.me ? LV ? LV.nav() : `<button type="button" class="linkish" id="logout">로그아웃</button>`
    : onCouponPage() ? "" : `<button type="button" class="nav-login" id="login-btn">로그인</button>`;
  // 공유 버튼은 페이지 제목 카드 안에 있다. 홈만 제목 카드가 없어서 여기(로고 줄)에 둔다
  const share = sec === "home" && !onCouponPage() ? shareBtn() : "";
  $("#nav").innerHTML = links + share + who + bell + admin;
  const lg = $("#login-btn"); if (lg) lg.onclick = () => openLogin();
  const b = $("#bell"); if (b) b.onclick = openNotis;
  updateBell();
  // 휴대폰에서는 섹션 이동을 화면 아래 탭으로
  // 탭은 한 번만 그리고, 이동할 때는 표시만 옮겨서 밑판이 미끄러지듯 움직이게 한다.
  const bar = $("#tabbar"), keys = ["home", "event", "run", "dugeun"], cur = grp || sec;
  if (!bar.firstChild) {
    const tab = (h, k, t, ic) => `<a href="${h}" data-k="${k}">${ic}<span>${t}</span></a>`;
    bar.innerHTML = `<span class="tab-ind" aria-hidden="true"></span>` + tab("#/", "home", "홈", TAB_HOME) + tab(gHref("event"), "event", "이벤트", TAB_EVENT) + tab(gHref("run"), "run", "러닝", TAB_RUN) + tab("#/dugeun", "dugeun", "두근", TAB_DG);
  }
  // 묶음 탭은 마지막에 보던 칸으로 간다
  bar.querySelectorAll("a[data-k=event], a[data-k=run]").forEach(a => a.setAttribute("href", gHref(a.dataset.k)));
  if (sec === "dugeun") readDgTab();
  renderSubnav(sec, grp);
  const idx = keys.indexOf(cur);
  bar.style.setProperty("--i", Math.max(0, idx));
  bar.classList.toggle("no-ind", idx < 0);
  bar.querySelectorAll("a[data-k]").forEach(a => {
    const on = a.dataset.k === cur, was = a.classList.contains("on");
    a.classList.toggle("on", on);
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    if (on && !was && bar.dataset.ready) { a.classList.remove("pop"); void a.offsetWidth; a.classList.add("pop"); }
  });
  bar.dataset.ready = "1";
  const lo = $("#logout");
  if (lo) lo.onclick = logout;
}
function logout() { if (confirm("이 기기에서 로그아웃하시겠습니까? 기록은 그대로 남습니다.")) { api.logout(state.me.token).catch(() => {}); setMe(null); location.hash = "#/"; route(); } }

/* ---------- 비밀번호 입력칸 (눈 아이콘으로 보기/가리기) ---------- */
const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/><path class="slash" d="m2 2 20 20"/></svg>';
const pwField = (name, placeholder, auto, min = 4) => `<span class="pw"><input name="${name}" type="password" minlength="${min}" maxlength="72" autocomplete="${auto}" placeholder="${placeholder}"><button type="button" class="eye" aria-label="비밀번호 보기" aria-pressed="false">${EYE}</button></span>`;
function bindPw(root) {
  root.querySelectorAll(".pw .eye").forEach(b => (b.onclick = () => {
    const inp = b.previousElementSibling, show = inp.type === "password";
    inp.type = show ? "text" : "password";
    b.setAttribute("aria-pressed", show); b.setAttribute("aria-label", show ? "비밀번호 가리기" : "비밀번호 보기");
    inp.focus();
  }));
}

/* ---------- 사진: 목록에는 작은 사진, 크게 볼 때만 원본 ---------- */
const BUCKET_PUBLIC = () => `${(cfg.supabaseUrl || "").replace(/\/$/, "")}/storage/v1/object/public/bingo-proofs/`;
const thumbOf = url => (LIVE && /\.jpg$/.test(url) ? url.replace(/\.jpg$/, "-t.jpg") : url);
// 작은 사진이 아직 없으면(예전에 올린 사진) 원본으로 바꿔 보여 준다.
document.addEventListener("error", e => {
  const t = e.target;
  if (t && t.tagName === "IMG" && t.dataset.full && t.getAttribute("src") !== t.dataset.full) t.src = t.dataset.full;
}, true);
// 창 안의 큰 사진: 목록에 이미 받아 둔 작은 사진을 밑에 깔고 자리도 미리 잡아서, 큰 사진이 오는 동안 창이 덜컥거리지 않게 한다
function proofTag(url, alt, style = "") {
  const t = [...document.images].find(i => i.dataset.full === url && i.naturalWidth);
  return `<img class="proof" src="${esc(url)}" alt="${esc(alt)}"${t ? ` width="${t.naturalWidth}" height="${t.naturalHeight}"` : ""} style="${t ? `background-image:url('${esc(cssUrl(t.currentSrc || t.src))}');` : ""}${style}">`;
}
// 창 안의 큰 사진: 목록에 이미 받아 둔 작은 사진을 밑에 깔고 자리도 미리 잡아서, 큰 사진이 오는 동안 창이 덜컥거리지 않게 한다
function proofTag(url, alt, style = "") {
  const t = [...document.images].find(i => i.dataset.full === url && i.naturalWidth);
  return `<img class="proof" src="${esc(url)}" alt="${esc(alt)}"${t ? ` width="${t.naturalWidth}" height="${t.naturalHeight}"` : ""} style="${t ? `background-image:url('${esc(cssUrl(t.currentSrc || t.src))}');` : ""}${style}">`;
}
const photoTag = (url, cls = "ph") => `<img class="${cls}" src="${esc(thumbOf(url))}" data-full="${esc(url)}" alt="" loading="lazy" decoding="async">`;

/* ---------- 빙고판 ---------- */
function boardHtml(pid, mine) {
  const m = subsOf(pid), { lines } = score(pid);
  const cells = CELLS.map(([title, sub], i) => {
    const s = m[i], st = s ? s.status : "empty";
    const bg = "";
    const tag = st === "pending" || st === "rejected" ? `<span class="tag">${STATUS_WORD[st]}</span>` : "";
    const label = `${NAMES[i]}${sub ? ", " + sub : ""}${s ? ", " + STATUS_WORD[st] : ""}`;
    return `<button type="button" class="cell is-${st}" data-cell="${i}" aria-label="${esc(label)}"${bg}>
      ${st === "approved" ? photoTag(s.photo_url) : ""}<span class="cell-no">${i + 1}</span>${tag}${st === "approved" ? MARK : ""}<span class="cell-title${title.length > 6 ? " long" : ""}">${esc(title)}</span>${sub ? `<span class="cell-sub">${esc(sub)}</span>` : ""}
    </button>`;
  }).join("");
  const strokes = lines.map(i => {
    const l = LINES[i], k = pid + ":" + i, fresh = !state.drawn.has(k); state.drawn.add(k);
    const a = `x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" pathLength="1"`;
    return `<g class="${fresh ? "fresh" : ""}"><line class="lane-edge" ${a}/><line class="lane" ${a}/></g>`;
  }).join("");
  return calSheet(`<div class="board${mine ? " mine" : ""}" data-player="${esc(pid)}">
    <div class="grid">${cells}</div>
    <svg class="lines" viewBox="0 0 ${N} ${N}" preserveAspectRatio="none" aria-hidden="true">${strokes}</svg>
  </div>`);
}

function tallyHtml(pid) {
  const { done, lines } = score(pid);
  const waiting = Object.values(subsOf(pid)).filter(s => s.status === "pending").length;
  return `<p class="lede tally">채운 칸 ${done.size}/${CELLS.length}${waiting ? ` · 확인 중 ${waiting}` : ""} · <b>${lines.length}</b>빙고</p>`;
}

function bindBoard(root) {
  root.querySelectorAll(".board").forEach(b => {
    const pid = b.dataset.player, mine = b.classList.contains("mine");
    b.querySelectorAll(".cell").forEach(c => (c.onclick = () => openCell(pid, +c.dataset.cell, mine)));
  });
}

/* ---------- 칸 열기 / 인증샷 올리기 ---------- */
async function shrink(file, MAX = 1280, Q = 0.78) {
  let src, w, h;
  try { src = await createImageBitmap(file); w = src.width; h = src.height; }
  catch {
    src = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error("이 사진은 열리지 않습니다. 다른 사진을 골라 주십시오")); im.src = URL.createObjectURL(file); });
    w = src.naturalWidth; h = src.naturalHeight;
  }
  const k = Math.min(1, MAX / Math.max(w, h));
  const cv = document.createElement("canvas"); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
  cv.getContext("2d").drawImage(src, 0, 0, cv.width, cv.height);
  return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error("사진을 줄이지 못했습니다. 다른 사진을 골라 주십시오")), "image/jpeg", Q));
}

function openCell(pid, cell, mine) {
  const dlg = $("#dlg"), title = NAMES[cell], sub = CELLS[cell][1];
  const s = subsOf(pid)[cell], st = s ? s.status : "empty";
  const owner = state.players.find(p => p.id === pid);
  const note = {
    empty: mine ? "인증샷을 올리면 운영진이 확인하고 칸을 채웁니다." : pid ? "아직 인증샷이 없습니다." : "가입하면 이 칸에 인증샷을 올릴 수 있습니다.",
    pending: "운영진 확인 중.",
    approved: "승인 완료." + (s && s.reject_reason ? ` 운영진 코멘트: ${s.reject_reason}` : ""),
    rejected: "반려됐습니다." + (s && s.reject_reason ? ` 사유: ${s.reject_reason}` : "") + (mine ? " 사진을 다시 올려 주십시오." : ""),
  }[st];
  const canUpload = mine && st !== "approved";
  dlg.innerHTML = `
    <form method="dialog" class="sheet">
      <button class="close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <p class="sheet-no">${cell + 1}번 칸 · ${esc(CELLS[cell][0])}</p>
      <h2>${esc(title)}</h2>
      ${sub ? `<p class="cond">${esc(sub)}</p>` : ""}
      ${GUIDES[cell] ? `<p class="guide">${esc(GUIDES[cell])}</p>` : ""}
      ${!mine && owner ? `<p class="by">${esc(owner.nickname)} 님의 칸</p>` : ""}
      ${s ? `${proofTag(s.photo_url, "인증샷")}` : ""}
      ${note ? `<p class="note is-${st}">${esc(note)}</p>` : ""}
      ${canUpload ? `
        <label class="pick">
          <input type="file" accept="image/*" id="file">
          <span>${s ? "다른 사진 고르기" : "사진 고르기"}</span>
        </label>
        <img class="proof" id="preview" alt="고른 사진 미리보기" hidden>
        <button type="button" class="btn" id="send" hidden>인증샷 올리기</button>
        ${st === "pending" || st === "rejected" ? `<button type="button" class="linkish" id="cancel">올린 사진 지우기</button>` : ""}
      ` : ""}
      ${mine && st === "approved" ? `<button type="button" class="linkish" id="del-ok">승인된 인증샷 지우기</button>` : ""}
      ${!mine && s && state.adminToken ? `<button type="button" class="linkish" id="del-adm">운영진 권한으로 이 인증샷 지우기</button>` : ""}
    </form>`;
  // 지우기는 두 번 눌러야 실행된다
  const twice = (b, run) => { if (!b) return; let armed = false; b.onclick = () => { if (!armed) { armed = true; b.textContent = "한 번 더 누르면 지워집니다. 칸이 다시 비워집니다."; return; } busy(b, run); }; };
  twice($("#del-ok", dlg), async () => { await api.cancel(state.me, BASE + cell); await refresh(); dlg.close(); route(); toast("인증샷을 지웠습니다"); });
  twice($("#del-adm", dlg), async () => { await api.adminDeleteSub(state.adminToken, s.id); await refresh(); dlg.close(); route(); toast("인증샷을 지웠습니다"); });
  if (canUpload) {
    let blob = null;
    const file = $("#file", dlg), send = $("#send", dlg), prev = $("#preview", dlg);
    file.onchange = async () => {
      if (!file.files[0]) return;
      try { blob = await shrink(file.files[0]); } catch (e) { return toast(e.message, true); }
      prev.src = URL.createObjectURL(blob); prev.hidden = false; send.hidden = false;
      const old = dlg.querySelector("img.proof:not(#preview)"); if (old) old.hidden = true;
    };
    send.onclick = () => busy(send, async () => {
      send.textContent = "올리는 중…";
      try { await api.submit(state.me, BASE + cell, blob); } finally { send.textContent = "인증샷 올리기"; }
      await refresh(); dlg.close(); route();
      toast("인증샷을 올렸습니다. 운영진이 확인하면 칸이 채워집니다");
    });
    const cancel = $("#cancel", dlg);
    if (cancel) cancel.onclick = () => busy(cancel, async () => {
      await api.cancel(state.me, BASE + cell); await refresh(); dlg.close(); route(); toast("올린 사진을 지웠습니다");
    });
  }
  dlg.showModal();
}
// 창이 열릴 때 닫기 버튼에 초점 테두리가 생겨 크게 보이지 않게 한다(자판으로 옮겨 가면 테두리는 그대로 보인다)
{ const d = $("#dlg"), show = d.showModal.bind(d); d.showModal = () => { show(); const c = d.querySelector(".close"); if (c && document.activeElement === c) c.blur(); }; }
// 상세 창을 닫으면 주소에서 그 id를 뗀다(안 떼면 새 소식을 받아 다시 그릴 때 닫은 창이 또 열린다)
// 창 바깥을 누르면 닫는다. 쓰던 내용이 있으면 닫지 않는다(X로만). 안에서 끌다가 바깥에서 뗀 것도 닫지 않는다
{
  const dlg = $("#dlg");
  const dirty = () => [...dlg.querySelectorAll("input, textarea, select")].some(i =>
    i.type === "file" ? i.files.length : i.type === "checkbox" || i.type === "radio" ? i.checked !== i.defaultChecked
    : i.tagName === "SELECT" ? [...i.options].some(o => o.selected !== o.defaultSelected) && i.selectedIndex > 0 : i.value !== i.defaultValue);
  let down = false;
  dlg.addEventListener("pointerdown", e => { down = e.target === dlg; });
  dlg.addEventListener("click", e => { if (down && e.target === dlg && !dirty() && !dlg.querySelector(".login-sheet input")) dlg.close(); down = false; });
}
$("#dlg").addEventListener("close", () => { const m = /^#\/(dugeun|gpx|shot)\//.exec(location.hash); if (m) history.replaceState(null, "", m[1] === "dugeun" ? dgHref() : `#/${m[1]}`); });
// 로그인을 마치고 창을 닫을 때는 보던 상세 주소를 그대로 둔다(로그인 뒤 그 상세가 다시 열리게)
const closeKeepHash = () => { const d = $("#dlg"), h = location.hash; if (!d.open) return; d.addEventListener("close", () => { if (location.hash !== h) history.replaceState(null, "", h); }, { once: true }); d.close(); };

/* ---------- 화면: 시작 / 내 빙고판 ---------- */
const HOWTO = `
  <ol class="howto">
    <li><b>가입하기</b><span>카카오로 로그인하고 닉네임과 연락처만 적으면 끝.</span></li>
    <li><b>칸을 눌러 인증샷 올리기</b><span>미션 한 날, 그 칸 누르고 사진 한 장.</span></li>
    <li><b>승인되면 칸이 채워집니다</b><span>가로·세로·대각선 한 줄이 차면 빙고 줄이 그어집니다.</span></li>
  </ol>`;

// 첫 화면: 가입(또는 이어서 하기) + 빙고/두근 두 갈래. 두 갈래는 가입 없이도 들어가 볼 수 있다.
// 서트방 인스타그램·오픈카톡방 바로가기 (첫 화면과 푸터에 같이 씀)

function doorsHtml() {
  const open = state.items.filter(i => i.status !== "done").length;
  const mine = state.me ? score(state.me.id) : null;
  const door = (href, art, n, unit, title, sub) => `<a class="door" href="${href}">
      <span class="door-art">${art}</span>
      <span class="door-n">${n}<small>${unit}</small></span>
      <b>${title}</b>
      <span class="door-sub">${sub}</span>
    </a>`;
  const mini = `<span class="mini big" aria-hidden="true">${CELLS.map((_, i) => `<i class="${mine ? (mine.done.has(i) ? "on" : "") : (i % (N + 1) === 0 ? "on" : "")}"></i>`).join("")}</span>`;
  const e496 = E496 && E496.door();
  return `<h2 class="home-h">이번 달</h2>
  <nav class="doors" aria-label="둘러볼 곳">
    ${e496 ? door(e496.href, e496.art, e496.n, e496.unit, e496.title, e496.sub) : ""}
    ${E496 && E496.bingoOff() ? "" : door("#/bingo", mini, mine ? mine.done.size : CELLS.length, "칸", "미션 빙고", `참가자 ${state.players.length}명`)}
    ${door("#/shot", CAM, state.shots.length, "장", "사진첩", "서트방이 함께한 순간들")}
    ${door("#/dugeun", BEAT, open, "개", "두근", "두 번째 주인을 만나는 근사한 물건")}
    ${door("#/gpx", `<span class="gpx-door">${TAB_GPX}</span>`, openGpxs().length, "개", "GPX", "서트방 러너들의 코스")}
  </nav>${LV ? LV.strip() : ""}${shotStripHtml()}`;
}
// 홈: 사진첩 줄 (최근 사진)
function shotStripHtml() {
  const list = [...state.shots].sort((x, y) => (y.created_at || "").localeCompare(x.created_at || "")).slice(0, 8);
  if (!list.length) return "";
  return `<section class="strip" aria-label="사진첩">
    <div class="films-h"><h2>사진첩</h2><a class="more" href="#/shot">전체 보기</a></div>
    <div class="films-track">${list.map(x => `<a class="strip-ph" href="#/shot/${esc(x.id)}"><img src="${esc(thumbOf(x.photo_url))}" alt="" loading="lazy" decoding="async"></a>`).join("")}</div>
  </section>`;
}

// ---------- 달력 ----------
const WEEK = ["일", "월", "화", "수", "목", "금", "토"];
const DAY = 86400000;
function kstToday() {
  const d = new Date(Date.now() + 9 * 3600000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: d.getUTCDay(), t: Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) };
}
function calNote(k) {
  const start = Date.UTC(2027, 1, 1), end = Date.UTC(2027, 3, 30);
  if (k.t < start) return `미션 빙고까지 D-${Math.round((start - k.t) / DAY)}`;
  if (k.t > end) return "2~4월 미션 빙고 끝";
  return `미션 빙고 ${Math.round((k.t - start) / DAY) + 1}일째, 남은 날 ${Math.round((end - k.t) / DAY)}일`;
}
const PINS = '<i class="bib-pin" aria-hidden="true"></i>'.repeat(4);
// 첫 화면 = 대회 번호표. 번호는 이번 달.
function calDay(title, lede) {
  const k = kstToday();
  const no = state.me ? state.players.findIndex(p => p.id === state.me.id) + 1 : 0;
  return `<section class="hero bib">
    ${PINS}
    ${no ? `<p class="bib-who"><span>No. ${String(no).padStart(3, "0")}</span></p>` : ""}
    <p class="bib-num" aria-hidden="true">${k.m}</p>
    <h1>${title}</h1>
    ${lede ? `<p class="lede">${lede}</p>` : ""}
    <p class="bib-note">${calNote(k)}</p>
    ${raceDdayHtml()}
  </section>`;
}
// 번호표 아래 두 줄: 가장 가까운 신청 시작·마감, 가장 가까운 대회 날. 지난 것과 날짜 미정은 뺀다.
// 같은 날이 여럿이면 제주 → 트레일 순으로 하나를 이름에 쓰고 "외 n"을 붙인다.
function raceDdayHtml() {
  const t = todayStr(), rs = state.races || [];
  const rank = r => (r.region === "jeju" ? 0 : 2) + (r.kind === "trail" ? 0 : 1);
  const pick = ev => {
    if (!ev.length) return null;
    const day = ev.reduce((m, e) => (e.d < m ? e.d : m), ev[0].d);
    const same = ev.filter(e => e.d === day).sort((a, b) => (a.k === b.k ? 0 : a.k === "마감" ? -1 : 1) || rank(a.r) - rank(b.r) || a.r.name.localeCompare(b.r.name, "ko"));
    const top = same.filter(e => e.k === same[0].k);
    return { ...top[0], more: top.length - 1 };
  };
  const reg = pick(rs.flatMap(r => [r.reg_open && r.reg_open >= t && { r, d: r.reg_open, k: "시작" }, r.reg_close && r.reg_close >= t && { r, d: r.reg_close, k: "마감" }].filter(Boolean)));
  const race = pick(rs.filter(r => r.race_start && (r.race_end || r.race_start) >= t).map(r => ({ r, d: r.race_start < t ? t : r.race_start, k: "대회" })));
  if (!reg && !race) return "";
  const dd = d => { const n = daysTo(d); return n <= 0 ? "D-DAY" : `D-${n}`; };
  const row = (e, label) => `<a class="br-row" href="#/race/${esc(e.r.id)}">
      <span class="br-k">${label}</span>
      <span class="br-n"><span class="br-name">${esc(e.r.name)}</span>${e.more ? `<span class="br-more">외 ${e.more}</span>` : ""}</span>
      <b class="br-d">${dd(e.d)}</b>
    </a>`;
  return `<div class="bib-race" aria-label="가까운 대회 일정">
    ${reg ? row(reg, reg.k === "시작" ? "신청 시작" : "신청 마감") : ""}
    ${race ? row(race, "다음 대회") : ""}
  </div>`;
}
// 빙고판 위에 요일 자리처럼 B I N G O를 단다.
const calSheet = board => `<div class="cal-sheet">
  <div class="cal-wk" aria-hidden="true"><span>B</span><span>I</span><span>N</span><span>G</span><span>O</span></div>
  ${board}
</div>`;
const MARK = '<svg class="mark" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 8C24 7 7 24 8 50s19 43 44 42 41-19 40-44C91 25 73 9 47 11"/></svg>';

// ---------- 메인 배너: 번호표 + 협찬 광고 ----------
// 광고는 게시 기간(한국 시간 기준 마지막 날 포함) 동안만 번호표 뒤에 붙는다. 기간이 지나면 번호표만 남는다.
const ADS = [
  { id: "stone", until: Date.UTC(2027, 0, 31), period: "~1.31", url: "https://m.place.naver.com/restaurant/1009808514/booking", go: "예약하기",
    img: "../assets/ad-stone.webp", name: "스톤 네이버 예약",
    alt: "러닝 머리띠를 두른 돌하르방이 입가에 소스를 묻히고 눈물 한 방울을 흘리며 파스타를 받아먹는 모습",
    logos: [["../assets/stone-logo.webp", "STONE 스톤"], ["../assets/blue-ribbon.webp", "블루리본 서베이 전국 2026 선정"]],
    lines: ["맛있어서", "굳었다."] },
];
const liveAds = () => { const t = kstToday().t; return ADS.filter(a => t <= a.until); };
function heroBanner(hero) {
  const ads = liveAds(), first = E496 ? E496.banner() : "";
  if (!ads.length && !first) return hero;
  const slide = a => `<a class="ad-slide ad-${a.id}" href="${a.url}" target="_blank" rel="noopener sponsored" aria-label="${a.name} 새 창으로 열기">
      <img class="ad-bg" src="${a.img}" alt="${a.alt}" loading="lazy" decoding="async">
      <span class="ad-meta"><span class="ad-tag">AD</span><span class="ad-period">게시 ${a.period}</span></span>
      <span class="ad-copy">${a.lines.map(l => `<b>${l}</b>`).join("")}</span>
      <span class="ad-foot"><span class="ad-logos">${a.logos.map(([src, alt]) => `<img src="${src}" alt="${alt}">`).join("")}</span><span class="ad-go">${a.go}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></span></span>
    </a>`;
  const n = ads.length + 1 + (first ? 1 : 0);
  return `<section class="hero-car" aria-roledescription="carousel" aria-label="메인 배너">
    <div class="hc-track">${first}${hero}${ads.map(slide).join("")}</div>
    <div class="hc-dots">${Array.from({ length: n }, (_, i) => `<button type="button" aria-label="${i + 1}번째 배너" ${i ? "" : 'aria-current="true"'}></button>`).join("")}</div>
  </section>`;
}
// 들어오자마자 4초마다 넘어간다. 손으로 넘기거나 점을 누르면 잠깐 쉬었다가 다시 돈다.
// 데이터가 새로 와서 홈을 다시 그려도 보던 장을 이어서 보여 준다.
let bannerTimer = 0, bannerAt = 0, bannerRest = 0;
function initBanner() {
  clearInterval(bannerTimer);
  const car = $(".hero-car"); if (!car) return;
  const track = $(".hc-track", car), dots = [...car.querySelectorAll(".hc-dots button")], n = dots.length;
  // 끝없이 한 방향으로 돌도록 맨 뒤에 첫 장의 복사본을 붙인다. 복사본에 닿으면 소리 없이 진짜 첫 장으로 옮긴다.
  const ghost = track.firstElementChild.cloneNode(true);
  ghost.setAttribute("aria-hidden", "true"); ghost.inert = true; ghost.classList.add("hc-ghost");
  track.appendChild(ghost);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const at = () => Math.round(track.scrollLeft / track.clientWidth);
  const go = (i, smooth = !calm) => track.scrollTo({ left: i * track.clientWidth, behavior: smooth ? "smooth" : "auto" });
  const mark = () => { bannerAt = at() % n; dots.forEach((d, k) => k === bannerAt ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")); };
  const wrap = () => { if (at() >= n) go(0, false); };
  const rest = () => { bannerRest = Date.now() + 8000; };
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(track._r); track._r = requestAnimationFrame(mark);
    clearTimeout(track._w); track._w = setTimeout(wrap, 160); // scrollend가 없는 브라우저용
  }, { passive: true });
  track.addEventListener("scrollend", wrap);
  ["pointerdown", "touchstart", "wheel"].forEach(e => track.addEventListener(e, rest, { passive: true }));
  dots.forEach((d, k) => d.onclick = () => { rest(); go(k); });
  if (bannerAt >= n) bannerAt = 0;
  go(bannerAt, false); mark();
  bannerTimer = setInterval(() => {
    if (!document.body.contains(track)) return clearInterval(bannerTimer);
    if (document.hidden || Date.now() < bannerRest) return;
    // 마지막 장 다음은 복사본(=첫 장). 도착하면 wrap이 진짜 첫 장으로 옮기고, 혹시 못 옮겼으면 여기서 옮긴 뒤 넘긴다
    let i = at(); if (i >= n) { go(0, false); i = 0; }
    go(i + 1);
  }, 4000);
}

/* ---------- 홈: 트레일러닝 영상 ---------- */
// 유튜브에 공개된 트레일러닝 영상 모음. 여기에 한 줄 더하면 홈에 카드가 늘어난다.
// id = 유튜브 주소의 v= 뒤 11자, t = 카드 제목, by = 채널, len = 길이
const FILMS = [
  { id: "zy1as6CTYXI", t: "언브레이커블: 웨스턴 스테이츠 100", by: "journeyfilm", len: "1시간 45분" },
  { id: "NDZdsqbcGTU", t: "꿈이 죽으러 가는 곳, 바클리 마라톤", by: "TheGingerRunner", len: "1시간 16분" },
  { id: "PgTEsybXw-4", t: "더 피니셔: 재스민 패리스와 바클리", by: "Singletrack", len: "46분" },
  { id: "iC7Lh4opLsc", t: "100마일을 달리는 법", by: "REI", len: "28분" },
  { id: "NEg_p1Lw2l4", t: "코트니 드왈터, 한 여름 100마일 세 번", by: "Salomon TV", len: "15분" },
  { id: "herA1iwUW8k", t: "몽블랑을 넘어서: UTMB 공식 다큐", by: "HOKA UTMB Mont-Blanc", len: "52분" },
  { id: "8je6AeWI-zw", t: "제주 국제 트레일러닝 3일간의 기록", by: "SBS Sports", len: "47분" },
  { id: "zmhvAN5qvK4", t: "길 위를 달리는 사람들, 장수 100마일", by: "락앤런 ROCKNRUN", len: "36분" },
];
const PLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l10-6.2a.8.8 0 0 0 0-1.4l-10-6.2a.8.8 0 0 0-1.2.7z"/></svg>`;
// 홈에 보이는 순서: 회원이 제보한 영상(새것 먼저) 다음에 기본 모음.
// 제보는 운영진이 승인해야 모두에게 보인다. 승인 전에는 올린 사람과 운영진에게만 "승인 대기"로 보인다.
const filmList = () => {
  const rows = (state.films || []).filter(f => f.status === "approved" || state.adminToken || (state.me && f.player_id === state.me.id));
  return [
    ...rows.map(f => ({ id: f.video_id, t: f.title, by: f.status === "approved" ? nickOf(f.player_id) + " 님 제보" : "승인 대기 · " + nickOf(f.player_id), wait: f.status !== "approved", row: f })),
    ...FILMS.filter(f => !rows.some(x => x.video_id === f.id)),
  ];
};
function filmsHtml() {
  const list = filmList();
  return `<section class="films" aria-label="트레일러닝 영상">
    <div class="films-h"><h2>영상</h2><button type="button" class="more" id="film-add">제보하기</button></div>
    <div class="films-track">${list.map(f => `
      <button type="button" class="film" data-film="${esc(f.id)}">
        <span class="film-thumb"><img src="https://i.ytimg.com/vi/${esc(f.id)}/hqdefault.jpg" alt="" loading="lazy" decoding="async" width="480" height="360"><i class="film-play">${PLAY}</i>${f.len ? `<em>${esc(f.len)}</em>` : ""}${f.wait ? `<em class="film-wait">승인 대기</em>` : ""}</span>
        <b>${esc(f.t)}</b>
      </button>`).join("")}
    </div>
  </section>`;
}
function openFilm(id) {
  const f = filmList().find(x => x.id === id); if (!f) return;
  const dlg = $("#dlg"), row = f.row;
  const mine = row && state.me && row.player_id === state.me.id, adm = row && state.adminToken;
  dlg.className = "film-dlg";
  dlg.innerHTML = `
    <form method="dialog" class="film-sheet">
      <button type="button" class="close" id="film-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <b class="film-top">${esc(f.t)}</b>
      <div class="film-frame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(f.id)}?autoplay=1&playsinline=1&rel=0" title="${esc(f.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
      <div class="film-meta"><span>${esc(f.by)}${f.len ? " · " + esc(f.len) : ""}</span></div>
      <div class="film-acts">${mine || adm ? `<button type="button" class="linkish" id="film-del">${adm ? (f.wait ? "반려" : "내리기") : "지우기"}</button>` : ""}${adm && f.wait ? `<button type="button" class="btn" id="film-ok">승인</button>` : ""}<a class="btn ghost" href="https://www.youtube.com/watch?v=${esc(f.id)}" target="_blank" rel="noopener">유튜브에서 보기</a></div>
    </form>`;
  $("#film-close", dlg).onclick = () => dlg.close();
  const del = $("#film-del", dlg);
  if (del) del.onclick = () => {
    if (!confirm(adm ? "이 영상을 내리시겠습니까?" : "제보한 영상을 지우시겠습니까?")) return;
    busy(del, async () => {
      await (adm ? api.filmRemove(state.adminToken, row.id) : api.filmDelete(state.me, row.id));
      await refresh(); dlg.close(); route(); toast(adm ? "영상을 내렸습니다" : "영상을 지웠습니다");
    });
  };
  const ok = $("#film-ok", dlg);
  if (ok) ok.onclick = () => busy(ok, async () => {
    await api.filmApprove(state.adminToken, row.id);
    await refresh(); dlg.close(); route(); toast("승인했습니다. 홈에 보입니다");
  });
  if (!dlg.open) dlg.showModal();
}
// 유튜브 주소(watch?v=, youtu.be/, shorts/, embed/, live/)나 영상 id에서 11자 id를 꺼낸다
function youtubeId(text) {
  const t = String(text || "").trim();
  if (/^[\w-]{11}$/.test(t)) return t;
  const m = t.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
  return m ? m[1] : "";
}
function openFilmAdd() {
  if (!state.me) return openLogin("영상 제보는 서트방 회원만 할 수 있습니다. 카카오로 로그인해 주십시오.");
  const dlg = $("#dlg");
  dlg.className = "";
  dlg.innerHTML = `
    <form class="sheet" id="film-form">
      <button type="button" class="close" id="film-x" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2>영상 제보</h2>
      <p>같이 보고 싶은 트레일러닝 영상을 올려 주십시오. 운영진이 확인하면 홈에 보입니다.</p>
      <label class="field">유튜브 주소<input name="url" inputmode="url" autocomplete="off" required placeholder="https://youtu.be/..."></label>
      <span class="film-peek" id="film-peek" hidden><img alt="" width="480" height="360"></span>
      <label class="field">제목<input name="title" maxlength="40" autocomplete="off" required placeholder="홈에 보일 제목, 40자까지"></label>
      <button class="btn" id="film-go">제보하기</button>
    </form>`;
  const form = $("#film-form", dlg), peek = $("#film-peek", dlg);
  form.url.oninput = () => {
    const id = youtubeId(form.url.value);
    peek.hidden = !id; if (id) peek.firstElementChild.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  };
  $("#film-x", dlg).onclick = () => dlg.close();
  form.onsubmit = ev => {
    ev.preventDefault();
    const id = youtubeId(form.url.value), title = form.title.value.trim();
    if (!id) return toast("유튜브 영상 주소를 확인해 주십시오", true);
    if (!title) return toast("제목을 적어 주십시오", true);
    busy($("#film-go", dlg), async () => {
      await api.filmPost(state.me, id, title);
      await refresh(); dlg.close(); route(); toast("제보했습니다. 운영진이 확인하면 홈에 보입니다");
    });
  };
  if (!dlg.open) dlg.showModal();
}
document.addEventListener("click", e => {
  if (!e.target.closest) return;
  const b = e.target.closest(".film[data-film]"); if (b) return openFilm(b.dataset.film);
  if (e.target.closest("#film-add")) openFilmAdd();
});
// 창을 닫으면 영상을 멈추고(프레임을 비운다) 다른 창이 물려받지 않게 표시를 뗀다
$("#dlg").addEventListener("close", e => { const d = e.target; if (d.classList.contains("film-dlg")) { d.innerHTML = ""; d.className = ""; } });

/* ---------- 산하 쿠폰 ---------- */
const couponIntro = kind => `<h1>산하 앱 ${kind === "life" ? "평생" : "1개월"} 이용권</h1><p>달리고 오른 기록을 산으로 그려 주는 앱입니다.</p>`;
const couponWho = '<p class="coupon-notice">12월 31일 낮 12시 46분까지 가입하신 분만 받으실 수 있습니다.</p>';
const couponHills = `<svg class="coupon-hills" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
  <path fill="#ffc98a" d="M0 64L56 26L92 49L133 33L197 74L278 24L354 61L400 27V100H0Z"/>
  <path fill="#4fb3b0" d="M0 76L94 39L145 62L213 12L304 69L361 43L400 60V100H0Z"/>
  <path fill="#14573f" d="M0 66L48 51L115 79L164 57L191 65L252 32L338 78L400 50V100H0Z"/>
  <path fill="#0d3f2d" d="M0 82L52 70L122 92L186 71L244 84L301 59L400 88V100H0Z"/>
  <path fill="none" stroke="#fdb12a" stroke-width="3" stroke-linecap="round" d="M126 99L195 82L163 77L213 64L203 57L252 32"/>
  <circle cx="252" cy="32" r="5" fill="#e64100" stroke="#fff3dc" stroke-width="2"/>
</svg>`;

// 홈은 스위치를 기다리지 않고 먼저 그린다.
async function showCouponEntry() {
  const heading = $("#app > .home-h");
  if (!heading) return;
  try {
    const me = state.me;
    if (await api.couponOpen(me) !== true || me !== state.me || !heading.isConnected) return;
    $("#app").insertAdjacentHTML("afterbegin", `<a class="coupon-paper coupon-entry" href="#/coupon">
      ${couponIntro()}<span>쿠폰 받기<i></i></span>${couponHills}</a>`);
  } catch { /* 함수가 없거나 연결이 끊기면 입구를 숨긴다. */ }
}

const onCouponPage = () => /^#\/?coupon$/.test(location.hash);
async function viewCoupon(reveal = false) {
  const app = $("#app"), me = state.me;
  app.innerHTML = '<p class="loading" role="status">불러오는 중입니다.</p>';
  const loading = app.firstElementChild;
  const current = () => loading.isConnected && onCouponPage() && me === state.me;
  let kind = "";
  const show = (content, scan = "") => {
    app.innerHTML = `<section class="coupon-paper coupon-bib">
      <div class="coupon-copy">${couponIntro(kind)}${content}</div>${scan}${couponHills}</section>
      <div class="coupon-notes"><p>${kind === "life" ? "자동 결제되지 않습니다." : "기간이 끝나도 자동 결제되지 않습니다."}</p>
      <p>한 분에 한 장입니다. 링크를 다른 분에게 보내지 마세요.</p></div>`;
  };
  try {
    const open = await api.couponOpen();
    if (!current()) return;
    if (open !== true) return couponHome();
    if (!me) {
      show(couponWho + '<button type="button" class="coupon-action">로그인</button>');
      $(".coupon-action").onclick = () => openLogin();
      return;
    }
    const c = await api.coupon(me);
    if (!current()) return;
    kind = c.kind;
    if (c.status === "closed") return couponHome();
    if (c.status === "late") return show(couponWho);
    if (c.status === "empty") return show('<p class="coupon-notice">쿠폰 100장이 모두 나갔습니다.</p>');
    // 스토어가 열리기 전에는 번호만 보여 주고 링크는 받지 않는다. 한쪽만 열렸으면 그 폰에서만 받는다.
    const phone = /Android/i.test(navigator.userAgent) ? "android"
      : /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? "ios" : "";
    if (Number.isInteger(c.no) && (c.status === "wait" || (c.status === "ready" && phone && !c[phone]))) {
      return show(`<div class="coupon-no">No. <strong>${c.no}</strong></div>
        <p class="coupon-notice">쿠폰을 준비하고 있습니다</p>
        <p>회원님 몫으로 한 장 맡아 두었습니다. 잠시 뒤 다시 열어 주세요.</p>
        <ol class="coupon-how"><li><a href="https://sanha.app/app" target="_blank" rel="noopener">산하 앱</a>을 먼저 설치하거나 최신 버전으로 업데이트해 주세요.</li>
        <li>‘쿠폰 받기’를 눌러 스토어에서 등록해 주세요.</li>
        <li>산하 앱을 열면 앱 전용 테마를 ${kind === "life" ? "" : "1개월 동안 "}모두 쓸 수 있습니다.</li></ol>
        <p>12월 31일 낮 12시 46분까지 가입하신 분만 받으실 수 있습니다.</p>`);
    }
    if (c.status !== "ready" || !Number.isInteger(c.no) || new URL(c.link).protocol !== "https:") throw new Error();
    const number = `<div class="coupon-no">No. <strong>${c.no}</strong></div>`;
    const received = () => {
      show(number + '<p class="coupon-notice">쿠폰을 받으셨습니다</p><button type="button" class="coupon-action">쿠폰 다시 보기</button>');
      $(".coupon-action").onclick = () => viewCoupon(true);
    };
    if (c.opened_at && !reveal) return received();

    const { default: toCanvas } = await import(new URL("../assets/coupon-qr.js", document.baseURI).href);
    if (!current()) return;
    const canvas = await toCanvas(c.link, { margin: 4, scale: 8 });
    if (!current()) return;
    canvas.removeAttribute("style");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "산하 이용권 QR 코드");
    show(number + '<a class="coupon-action coupon-phone" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">쿠폰 받기</a><p>먼저 <a href="https://sanha.app/app" target="_blank" rel="noopener">산하 앱</a>을 설치하거나 최신 버전으로 업데이트해 주세요.</p>',
      `<div class="coupon-scan"><p class="coupon-phone">다른 폰으로 받을 때 찍어 주세요.</p>
      <p class="coupon-computer">쓰실 폰으로 찍어 주세요.</p></div>`);
    $(".coupon-scan").prepend(canvas);
    const link = $(".coupon-action");
    link.href = c.link;
    link.onclick = async () => {
      try {
        await api.couponTap(me);
        if (link.isConnected && state.me === me) received();
      } catch {
        if (link.isConnected) toast("받은 시각을 저장하지 못했습니다. 다시 시도해 주세요.", true);
      }
    };
  } catch (e) {
    if (!current()) return;
    if (me && e.message?.startsWith("로그인이 풀렸")) { setMe(null); route(); return; }
    show('<p class="coupon-notice" role="alert">쿠폰을 불러오지 못했습니다.</p><button type="button" class="coupon-action">다시 시도</button>');
    $(".coupon-action").onclick = () => viewCoupon(reveal);
  }
  function couponHome() {
    history.replaceState(null, "", "#/");
    route();
  }
}

// 뒤로 가기 캐시에 링크와 QR이 남지 않게 하고, 복원되면 서버에서 다시 확인한다.
window.addEventListener("pagehide", () => { if (onCouponPage()) $("#app").replaceChildren(); });
window.addEventListener("pageshow", e => { if (e.persisted && onCouponPage()) route(); });

function viewHome() {
  const app = $("#app");
  if (state.me) {
    app.innerHTML = `
      ${heroBanner(calDay(`<span class="keep">${esc(state.me.nickname)} 님,</span> 환영합니다`))}
      ${doorsHtml()}
      ${filmsHtml()}`;
    initBanner(); showCouponEntry();
    return;
  }
  app.innerHTML = `
    ${heroBanner(calDay(`${kstToday().m}월의 서트방`, `${E496 && E496.main() ? "1월 496, " : ""}${E496 && E496.bingoOff() ? "" : "미션 빙고, "}사진첩, 장터 두근, GPX 공유까지. 서트방과 함께해요.`))}
    ${doorsHtml()}
    ${filmsHtml()}`;
  initBanner(); showCouponEntry();
}

/* ---------- 카카오 로그인 ---------- */
// 카카오에서 확인을 마치면 이미 연결된 회원은 바로 들어오고, 아직이면 연결표(ticket)를 받아 아래 셋 중 하나로 잇는다.
// ① 원래 닉네임 + 비밀번호  ② 원래 닉네임 + 운영진이 준 연결 코드  ③ 처음이면 닉네임 + 연락처로 가입
const KAKAO_STATE = "stb-kakao-state", KAKAO_BACK = "stb-kakao-back", KAKAO_BC = "stb-kakao";
// PC에서는 카카오 로그인을 작은 새 창(팝업)으로 띄운다. 팝업 창이 막히거나 휴대폰이면 지금 창에서 카카오로 넘어간다.
// 팝업 상태값은 "p"로 시작하고 localStorage에 둔다(새 창과 같이 봐야 해서). 새 창은 결과를 BroadcastChannel로 이 창에 넘기고 닫힌다.
const kakaoPopOk = () => LIVE && "BroadcastChannel" in window && matchMedia("(hover: hover) and (pointer: fine)").matches;
const newState = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, "0")).join("");
let kakaoChan = null;
function kakaoListen() {
  if (kakaoChan) return;
  kakaoChan = new BroadcastChannel(KAKAO_BC);
  kakaoChan.onmessage = e => {
    // 서트방 탭이 여러 개 열려 있어도 로그인 버튼을 누른 탭(sessionStorage)만 처리한다
    const d = e.data || {}, want = sessionStorage.getItem(KAKAO_STATE);
    if (d.type !== "code" || !want || d.state !== want) return;
    sessionStorage.removeItem(KAKAO_STATE); localStorage.removeItem(KAKAO_STATE);
    kakaoChan.postMessage({ type: "ack", state: d.state });
    kakaoFinish(d.code);
  };
}
// web=true면 카카오톡 앱을 거치지 않고 카카오 계정(웹)으로 로그인한다
async function kakaoStart(btn, web) {
  if (!LIVE) return busy(btn, async () => kakaoDone(await api.kakaoEnter("demo", "")));
  if (!web && kakaoPopOk()) {
    // 클릭 바로 그 순간에 창을 열어야 브라우저가 막지 않는다
    const st = "p" + newState(), w = 480, h = 700;
    const x = Math.max(0, Math.round(screenX + (outerWidth - w) / 2)), y = Math.max(0, Math.round(screenY + (outerHeight - h) / 2));
    localStorage.setItem(KAKAO_STATE, st); sessionStorage.setItem(KAKAO_STATE, st);
    kakaoListen();
    const pop = window.open(`${location.origin}/?kakao=${st}`, "stb-kakao", `popup,width=${w},height=${h},left=${x},top=${y}`);
    if (pop) { try { pop.focus(); } catch { /* 이미 앞에 있음 */ } toast("카카오 로그인 창을 열었습니다"); return; }
    localStorage.removeItem(KAKAO_STATE); sessionStorage.removeItem(KAKAO_STATE);
  }
  if (btn) { btn.disabled = true; btn.lastChild.textContent = "카카오로 이동하는 중…"; }
  const K = await kakao();
  if (!K || !K.Auth) {
    if (btn) { btn.disabled = false; btn.lastChild.textContent = "카카오로 시작하기"; }
    return toast("카카오를 불러오지 못했습니다. 잠시 뒤 다시 눌러 주십시오", true);
  }
  const st = newState();
  sessionStorage.setItem(KAKAO_STATE, st);
  sessionStorage.setItem(KAKAO_BACK, location.hash || "#/");
  // 아이폰 크롬 등 사파리가 아닌 브라우저와 홈 화면 앱은 카카오톡 앱을 거치면 돌아올 때 사파리로 열려 로그인이 이어지지 않는다
  // → 그때는 카카오톡 앱을 거치지 않고 이 창 안에서 카카오 계정으로 로그인한다
  K.Auth.authorize({ redirectUri: `${location.origin}/`, state: st, throughTalk: !web && talkOk() });
}
const talkOk = () => {
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) return false;
  if (ios && !/KAKAOTALK/i.test(ua) && /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|Whale|NAVER|DaumApps|Instagram|FBAN|FBAV|Line\//.test(ua)) return false;
  return true;
};
// 카카오 쪽에서 돌아오기만 하고(뒤로 가기·앱 전환) 로그인이 안 됐으면 버튼을 다시 누를 수 있게 되돌린다
function kakaoBtnReset() {
  document.querySelectorAll("button[disabled]").forEach(b => {
    if (b.lastChild && b.lastChild.textContent === "카카오로 이동하는 중…") { b.disabled = false; b.lastChild.textContent = "카카오로 시작하기"; }
  });
}
addEventListener("pageshow", kakaoBtnReset);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") setTimeout(kakaoBtnReset, 1500); });
// 팝업 창 안에서만 도는 부분. 처리했으면 true(사이트 화면은 그리지 않는다)
async function kakaoPopup() {
  const q = new URLSearchParams(location.search), go = q.get("kakao"), st = q.get("state") || "";
  // 사이트 화면을 지우지 않고 위에 덮는다(원래 창이 닫혀 이 창에서 이어 갈 때 화면이 남아 있어야 한다)
  const say = t => { let p = $(".kakao-wait"); if (!p) { p = document.createElement("p"); p.className = "kakao-wait"; document.body.appendChild(p); } p.textContent = t; };
  if (go && /^p[0-9a-f]{24}$/.test(go)) {
    say("카카오로 이동하는 중입니다…");
    const K = await kakao();
    if (!K || !K.Auth) { say("카카오를 불러오지 못했습니다. 이 창을 닫고 다시 눌러 주십시오."); return true; }
    K.Auth.authorize({ redirectUri: `${location.origin}/`, state: go });
    return true;
  }
  if (!st.startsWith("p") || !(q.has("code") || q.has("error")) || !("BroadcastChannel" in window)) return false;
  say("로그인을 마무리하는 중입니다…");
  const got = await new Promise(res => {
    const ch = new BroadcastChannel(KAKAO_BC);
    const t = setTimeout(() => { ch.close(); res(false); }, 2500);
    ch.onmessage = e => { if (e.data && e.data.type === "ack" && e.data.state === st) { clearTimeout(t); ch.close(); res(true); } };
    ch.postMessage({ type: "code", state: st, code: q.get("code") });
  });
  if (!got) { $(".kakao-wait").remove(); return false; } // 원래 창이 닫혔으면 이 창에서 그대로 로그인한다
  history.replaceState(null, "", "/");
  window.close();
  say("로그인 창을 닫아도 됩니다.");
  return true;
}
// 웹 푸시: 이 기기를 받는 기기로 등록한다(서비스 워커 sw.js). 키는 Edge Function이 만들어 둔다.
const urlB64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
async function pushPanel() {
  const box = $("#pu-box"); if (!box) return;
  const ok = LIVE && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const paint = rows => {
    const ul = $("#pu-list"); if (!ul) return;
    ul.innerHTML = rows.length ? rows.map(t => `
      <li><div><b>${esc(t.label || "이름 없음")}</b><span>${t.last_error ? `보내기 실패(${esc(t.last_error)}). 지우고 다시 켜 주십시오` : t.last_ok_at ? `마지막 전송 ${new Date(t.last_ok_at).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}` : "연결됨"}</span></div>
        <span class="adm-btns"><button type="button" class="btn ghost small-btn" data-pudev="${esc(t.id)}" data-on="${t.dev_notes ? "1" : ""}">${t.dev_notes ? "개발판 메모 알림 끄기" : "개발판 메모 알림 켜기"}</button><button type="button" class="btn ghost small-btn" data-putest="${esc(t.id)}">시험 보내기</button><button type="button" class="btn ghost small-btn" data-pudel="${esc(t.id)}">지우기</button></span></li>`).join("")
      : `<li><div><span>아직 푸시를 받는 기기가 없습니다.</span></div></li>`;
    ul.querySelectorAll("[data-pudev]").forEach(b => (b.onclick = () => busy(b, async () => { await api.notify("push_devnotes", { id: Number(b.dataset.pudev), on: !b.dataset.on }); toast(b.dataset.on ? "개발판 메모 알림을 껐습니다" : "이 기기로 개발판 메모 알림이 옵니다"); load(); })));
    ul.querySelectorAll("[data-putest]").forEach(b => (b.onclick = () => busy(b, async () => { await api.notify("push_test", { id: Number(b.dataset.putest) }); toast("시험 푸시를 보냈습니다"); load(); })));
    ul.querySelectorAll("[data-pudel]").forEach(b => (b.onclick = () => busy(b, async () => {
      const mine = b.dataset.pudel === localStorage.getItem("stb-push-id");
      await api.notify("push_remove", { id: Number(b.dataset.pudel) });
      if (mine) { const reg = await navigator.serviceWorker.getRegistration(); const sub = reg && await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); localStorage.removeItem("stb-push-id"); }
      toast("지웠습니다"); load();
    })));
  };
  const load = () => {
    api.notify("push_list").then(r => { paint(r.subs || []); draw(r.subs || []); }).catch(e => { const ul = $("#pu-list"); if (ul) ul.innerHTML = `<li><div><span>${esc(e.message)}</span></div></li>`; });
  };
  const draw = async rows => {
    if (/KAKAOTALK/i.test(navigator.userAgent)) { box.innerHTML = `<p class="small adm-note">카카오톡 안에서 연 화면에서는 푸시를 켤 수 없습니다. 크롬이나 삼성 인터넷에서 seotbang.com을 열어 켜 주세요.</p>`; return; }
    if (!ok) { box.innerHTML = `<p class="small adm-note">이 브라우저에서는 푸시 알림을 쓸 수 없습니다.${ios ? " 아이폰·아이패드는 사파리에서 홈 화면에 추가한 서트방 앱으로 열어 주세요." : ""}</p>`; return; }
    if (ios && !standalone) { box.innerHTML = `<p class="small adm-note">아이폰은 사파리에서 공유 버튼 > 홈 화면에 추가로 서트방 앱을 만든 뒤, 그 앱에서 이 화면을 열어 켜 주세요.</p>`; return; }
    if (Notification.permission === "denied") { box.innerHTML = `<p class="small adm-note">이 기기에서 알림이 막혀 있습니다. 기기 설정에서 서트방(또는 이 사이트) 알림을 허용한 뒤 다시 열어 주세요.</p>`; return; }
    const reg = await navigator.serviceWorker.getRegistration("/"), sub = reg && await reg.pushManager.getSubscription();
    const mine = sub && rows.some(r => String(r.id) === localStorage.getItem("stb-push-id"));
    box.innerHTML = mine
      ? `<p class="small adm-note">이 기기는 푸시를 받고 있습니다.</p>`
      : `<label class="small">이 기기 이름 <input id="pu-name" maxlength="30" autocomplete="off" placeholder="예: 이빈 폰" value="${esc(localStorage.getItem("stb-push-name") || "")}"></label>
         <button type="button" class="btn" id="pu-on">이 기기로 푸시 받기</button>`;
    const on = $("#pu-on"); if (!on) return;
    on.onclick = () => busy(on, async () => {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") throw new Error("알림을 허용해야 푸시를 받을 수 있습니다");
      const { key } = await api.notify("push_key");
      const r = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      await navigator.serviceWorker.ready;
      const s = (await r.pushManager.getSubscription()) || await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64(key) });
      const label = ($("#pu-name").value || "").trim() || (ios ? "아이폰" : /Android/.test(navigator.userAgent) ? "안드로이드" : "컴퓨터");
      localStorage.setItem("stb-push-name", label);
      const res = await api.notify("push_subscribe", { subscription: s.toJSON(), label });
      localStorage.setItem("stb-push-id", String(res.id));
      toast("푸시를 켰습니다. 확인 알림을 보냈습니다"); load();
    });
  };
  load();
}
// 카카오에서 돌아왔을 때(?code=…&state=…) 한 번 처리한다
async function kakaoReturn() {
  const q = new URLSearchParams(location.search);
  if (!q.has("code") && !q.has("error")) return;
  const code = q.get("code"), st = q.get("state") || "";
  const pop = st.startsWith("p"), want = pop ? localStorage.getItem(KAKAO_STATE) : sessionStorage.getItem(KAKAO_STATE);
  const back = pop ? "#/" : sessionStorage.getItem(KAKAO_BACK) || "#/";
  if (pop) localStorage.removeItem(KAKAO_STATE);
  sessionStorage.removeItem(KAKAO_STATE); sessionStorage.removeItem(KAKAO_BACK);
  history.replaceState(null, "", `${location.pathname}${back}`);
  if (code && (!want || st !== want)) return toast("카카오 로그인 확인이 맞지 않습니다. 다시 시도해 주십시오", true);
  kakaoFinish(code);
}
async function kakaoFinish(code) {
  if (!code) return toast("카카오 로그인을 취소했습니다");
  try { kakaoDone(await api.kakaoEnter(code, `${location.origin}/`)); }
  catch (e) { toast(e.message || "카카오 로그인에 실패했습니다", true); }
}
function kakaoDone(r) {
  if (r.linked) {
    state.kakao = null; setMe({ id: r.id, nickname: r.nickname, token: r.token });
    closeKeepHash();
    refresh().catch(() => {}).then(() => { route(); toast(`${r.nickname} 님, 환영합니다`); });
  } else {
    state.kakao = { ticket: r.ticket, name: r.name || "" };
    route();
    openLogin();
  }
}
const linkDone = async r => {
  state.kakao = null; setMe({ id: r.id, nickname: r.nickname, token: r.token });
  closeKeepHash();
  await refresh(); route();
};
const linkFail = (box, e) => {
  const msg = e.message || "문제가 생겼습니다";
  if (msg.includes("카카오로 다시 시작")) { state.kakao = null; enterBox(box); }
  throw e;
};

function enterBox(box) {
  if (!box) return;
  if (state.kakao && state.kakao.ticket) return linkStep(box, "");
  box.innerHTML = `
    <div class="enter-step">
      <button type="button" class="btn kakao-login" id="kakao-go">${TALK}카카오로 시작하기</button>
      ${LIVE && !kakaoPopOk() && talkOk() ? `<button type="button" class="linkish" id="kakao-web">카카오톡이 안 열리면 카카오 계정으로 로그인</button>` : ""}
      <p class="small">처음이면 가입하고, 원래 쓰던 닉네임이 있으면 카카오와 한 번만 연결하면 됩니다. 빙고, 사진첩, 두근 기록은 그대로 이어집니다.</p>
    </div>`;
  const b = $("#kakao-go"); b.onclick = () => kakaoStart(b);
  const w = $("#kakao-web"); if (w) w.onclick = () => kakaoStart(b, true);
}

function linkStep(box, mode, keepNick) {
  const t = state.kakao.ticket, who = esc(state.kakao.name || "카카오");
  const nickInput = v => `<label>닉네임<input id="nick-in" lang="ko" inputmode="text" maxlength="12" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next" placeholder="톡방에서 쓰는 이름 (ex. 홍길동)" value="${esc(v || "")}"></label>`;
  const back = `<button type="button" class="linkish" id="lk-back">처음으로</button>`;
  if (!mode) {
    box.innerHTML = `
      <div class="enter-step">
        <p class="who-line"><b>${who}</b> 님, 카카오 확인이 끝났습니다. 서트방에서 쓰던 닉네임이 있나요?</p>
        <button type="button" class="btn" data-m="link">네, 원래 쓰던 닉네임이 있어요</button>
        <button type="button" class="btn ghost" data-m="join">아니요, 처음이에요</button>
        <p class="small">원래 닉네임과 연결하면 기록이 그대로 이어집니다. 15분 안에 마쳐 주십시오.</p>
        <button type="button" class="linkish" id="lk-cancel">다른 카카오 계정으로 하기</button>
      </div>`;
    box.querySelectorAll("[data-m]").forEach(b => (b.onclick = () => linkStep(box, b.dataset.m)));
    $("#lk-cancel").onclick = () => { state.kakao = null; enterBox(box); };
    return;
  }
  if (mode === "join") {
    box.innerHTML = `
      <form id="lk-form" novalidate>
        <p class="who-line">서트방에서 쓸 닉네임과 연락처를 적어 주십시오.</p>
        ${nickInput(keepNick)}
        <label>연락처<input name="contact" type="tel" inputmode="tel" maxlength="20" autocomplete="tel" placeholder="010-1234-5678"></label>
        <p class="small">연락처는 두근에서 거래가 성사된 상대에게만 보입니다.</p>
        <button class="btn" id="lk-go">가입하기</button>
        ${back}
      </form>`;
    const f = $("#lk-form");
    $("#lk-back").onclick = () => linkStep(box, "");
    f.onsubmit = e => {
      e.preventDefault();
      const nick = $("#nick-in").value.trim(), contact = f.contact.value.trim();
      if (!nick) return toast("닉네임을 먼저 적어야 합니다", true);
      if (!okContact(contact)) { f.contact.focus(); return toast(contact ? "연락처를 다시 확인해 주십시오. 예: 010-1234-5678" : "연락처가 비어 있습니다", true); }
      busy($("#lk-go"), async () => {
        try { await linkDone(await api.kakaoJoin(t, nick, contact)); toast("가입 완료. 가고 싶은 곳을 고르면 됩니다"); }
        catch (err) { linkFail(box, err); }
      });
    };
    return;
  }
  if (mode === "link") { // 닉네임 먼저(아이폰 자판 문제로 비밀번호 칸과 같이 두지 않는다)
    box.innerHTML = `
      <div class="enter-step">
        <p class="who-line">원래 쓰던 닉네임을 적어 주십시오.</p>
        ${nickInput(keepNick)}
        <button type="button" class="btn" id="nick-go">다음</button>
        ${back}
      </div>`;
    const inp = $("#nick-in"), next = () => {
      const nick = inp.value.trim();
      if (!nick) return toast("닉네임을 먼저 적어야 합니다", true);
      linkStep(box, "pass", nick);
    };
    $("#nick-go").onclick = next;
    inp.onkeydown = e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); next(); } };
    $("#lk-back").onclick = () => linkStep(box, "");
    inp.focus();
    return;
  }
  const code = mode === "code";
  box.innerHTML = `
    <form id="lk-form" novalidate>
      <p class="who-line"><b>${esc(keepNick)}</b> 님, ${code ? "운영진에게 받은 연결 코드 6자리를 적어 주십시오." : "원래 쓰던 비밀번호를 적어 주십시오. 이번 한 번만 쓰고, 다음부터는 카카오로 들어옵니다."}</p>
      ${code ? `<label>연결 코드<input name="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="6자리 숫자"></label>`
        : `<label>비밀번호${pwField("pass", "원래 비밀번호", "current-password", 1)}</label>`}
      <button class="btn" id="lk-go">카카오와 연결하기</button>
      <button type="button" class="linkish" id="lk-switch">${code ? "비밀번호로 연결하기" : "비밀번호를 잊었어요"}</button>
      ${code ? "" : `<p class="small" id="lk-help" hidden>운영진에게 닉네임을 알려 주면 연결 코드를 받을 수 있습니다. 서트방 오픈카톡방에서 운영진을 불러 주십시오.</p>`}
      <button type="button" class="linkish" id="lk-nick">닉네임 다시 적기</button>
    </form>`;
  bindPw(box);
  const f = $("#lk-form");
  $("#lk-nick").onclick = () => linkStep(box, "link", keepNick);
  $("#lk-switch").onclick = () => linkStep(box, code ? "pass" : "code", keepNick);
  (code ? f.code : f.pass).focus();
  f.onsubmit = e => {
    e.preventDefault();
    const v = code ? f.code.value.replace(/\D/g, "") : f.pass.value;
    if (code && v.length !== 6) return toast("연결 코드는 6자리 숫자입니다", true);
    if (!code && !v) return toast("비밀번호를 적어 주십시오", true);
    busy($("#lk-go"), async () => {
      try { await linkDone(await (code ? api.kakaoLinkCode(t, keepNick, v) : api.kakaoLink(t, keepNick, v))); toast("카카오와 연결했습니다. 기록은 그대로입니다"); }
      catch (err) { const h = $("#lk-help"); if (h) h.hidden = false; linkFail(box, err); }
    });
  };
}

function viewBingo() {
  const app = $("#app");
  if (state.me) {
    app.innerHTML = `
      <section class="dg-head bib bib-mini">${PINS}${shareBtn()}
        <div>
          <h1>${TAB_BINGO}${esc(state.me.nickname)} 님의 빙고판</h1>
          ${tallyHtml(state.me.id)}
        </div>
      </section>
      ${boardHtml(state.me.id, true)}
      <p class="hint">칸을 누르면 인증샷을 올릴 수 있습니다.</p>
      ${rankingHtml()}
      ${PRIZE_HTML}
      <details class="fold"><summary>참여 방법·규칙 다시 보기</summary>${HOWTO}${RULES_HTML}</details>`;
    bindBoard(app);
    cheer();
    return;
  }
  app.innerHTML = `
    <section class="dg-head bib bib-mini">${PINS}${shareBtn()}
      <div>
        <h1>${TAB_BINGO}2~4월 미션 빙고</h1>
        <p class="lede">${calNote(kstToday())}</p>
      </div>
      <button type="button" class="btn" id="bingo-join">가입하고 시작</button>
    </section>
    <details class="fold"><summary>참여 방법·규칙 보기</summary>${HOWTO}${RULES_HTML}</details>
    <section>
      <h2>빙고판 미리 보기</h2>
      ${calSheet(`<div class="board"><div class="grid">${CELLS.map(([t, s], i) => `<button type="button" class="cell is-empty" data-cell="${i}" aria-label="${esc(NAMES[i])}"><span class="cell-no">${i + 1}</span><span class="cell-title${t.length > 6 ? " long" : ""}">${esc(t)}</span>${s ? `<span class="cell-sub">${esc(s)}</span>` : ""}</button>`).join("")}</div></div>`)}
    </section>
    ${rankingHtml()}
    ${PRIZE_HTML}`;
  $("#bingo-join").onclick = () => openLogin();
  // 미리 보기 판도 칸을 누르면 미션 설명이 보인다
  app.querySelectorAll(".board .cell").forEach(c => (c.onclick = () => openCell(null, +c.dataset.cell, false)));
}

// 새 빙고 줄이 생기면 빙고판 위에서 축하 영상을 한 번 틀어 준다.
function cheer() {
  const n = score(state.me.id).lines.length, key = "stb-bingo-cheer-" + state.me.id;
  let seen = 0;
  try { seen = Number(localStorage.getItem(key)) || 0; } catch { /* 저장 불가 */ }
  try { if (n !== seen) localStorage.setItem(key, String(n)); } catch { /* 저장 불가 */ }
  if (n <= seen) return;
  const board = $("#app .board");
  if (!board) return;
  const o = document.createElement("button");
  o.type = "button"; o.className = "cheer"; o.setAttribute("aria-label", "축하 화면 닫기");
  o.innerHTML = `<img src="../assets/cheer.webp?v=${Date.now()}" alt="빙고 축하">`;
  const close = () => { o.classList.add("out"); setTimeout(() => o.remove(), 350); };
  o.onclick = close;
  setTimeout(() => { board.appendChild(o); setTimeout(close, 6700); }, 900);
}

// 산타를 누르면 보따리가 터지면서 선물과 색종이가 쏟아진다.
const GIFT_COLORS = ["#e64100", "#fdb12a", "#4fb3b0", "#ffc98a", "#fff3dc", "#14573f"];
const giftSvg = (box, ribbon) => `<svg width="22" height="22" viewBox="0 0 22 22"><rect x="2" y="8" width="18" height="12" rx="1.5" fill="${box}"/><rect x="1" y="5" width="20" height="5" rx="1.2" fill="${box}" stroke="rgba(0,0,0,.15)"/><rect x="9.5" y="5" width="3" height="15" fill="${ribbon}"/><path d="M11 5C8 1 4 2 6 5M11 5c3-4 7-3 5 0" fill="none" stroke="${ribbon}" stroke-width="2" stroke-linecap="round"/></svg>`;
function confetti(ox, oy, colors, giftEvery) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const n = calm ? 10 : 46;
  for (let i = 0; i < n; i++) {
    const el = document.createElement("div");
    el.className = "gift";
    const c = colors[i % colors.length];
    if (i % giftEvery === 0) el.innerHTML = giftSvg(c, GIFT_COLORS[(i + 2) % GIFT_COLORS.length]);
    else { el.style.width = (5 + Math.random() * 5) + "px"; el.style.height = (8 + Math.random() * 6) + "px"; el.style.background = c; el.style.borderRadius = "1px"; }
    document.body.appendChild(el);
    const ang = (-150 + Math.random() * 120) * Math.PI / 180, sp = 320 + Math.random() * 520;
    const vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp, g = 1500, spin = (Math.random() - .5) * 1440;
    const dur = calm ? 900 : 1500 + Math.random() * 900, frames = [];
    for (let k = 0; k <= 16; k++) {
      const t = (k / 16) * dur / 1000;
      frames.push({ transform: `translate(${ox + vx * t}px, ${oy + vy * t + g * t * t / 2}px) rotate(${spin * t}deg)`, opacity: k > 12 ? 1 - (k - 12) / 4 : 1 });
    }
    el.animate(frames, { duration: dur, easing: "linear", fill: "forwards" }).onfinish = () => el.remove();
  }
}
// 세 번째: 속옷 차림 산타가 후다닥 도망간다. 화면 밖으로 나가면 옷을 다시 입고 처음부터 달린다.
function santaFlee(santa) {
  const lane = $(".santa-lane");
  if (!lane || santa.classList.contains("dash")) return;
  const x = new DOMMatrix(getComputedStyle(lane).transform).m41;
  santa.classList.add("dash");
  lane.style.animation = "none";
  const run = lane.animate([{ transform: `translateX(${x}px)` }, { transform: `translateX(${innerWidth + 40}px)` }],
    { duration: Math.max(350, (innerWidth + 40 - x) * 1.6), easing: "cubic-bezier(.5,0,1,1)", fill: "forwards" });
  run.onfinish = () => {
    santa.classList.remove("dash", "popped", "stripped");
    run.cancel(); lane.style.animation = "";
  };
}
function santaBurst() {
  const santa = $(".santa");
  if (!santa) return;
  if (santa.classList.contains("stripped")) return santaFlee(santa);
  const r = santa.getBoundingClientRect();
  if (!santa.classList.contains("popped")) {
    // 첫 번째: 보따리가 터진다
    santa.classList.add("popped");
    confetti(r.left + r.width * 0.25, r.top + r.height * 0.45, GIFT_COLORS, 3);
  } else {
    // 두 번째: 옷이 선물처럼 터지고 속옷만 남는다
    santa.classList.add("stripped");
    confetti(r.left + r.width * 0.48, r.top + r.height * 0.55, ["#e64100", "#c93800", "#fff3dc", "#e64100", "#0d3f2d"], 4);
  }
  // 보따리와 옷은 산타가 화면 밖으로 나갔다가 다시 들어올 때 돌아온다.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) setTimeout(() => santa.classList.remove("popped", "stripped"), 8000);
}
document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".santa")) santaBurst(); });
// 시상대 사람을 누르면 춤춘다 (사람 말고 단상을 누르면 참가자 페이지로)
document.addEventListener("mousedown", e => { if (e.target.closest && e.target.closest(".pod-fig")) e.preventDefault(); }); // 눌러도 초점 테두리가 생기지 않게
document.addEventListener("click", e => {
  const fig = e.target.closest && e.target.closest(".pod-fig");
  if (!fig) return;
  e.preventDefault(); podDance(fig);
});
document.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("pod-fig")) { e.preventDefault(); podDance(e.target); }
});
document.querySelector(".santa-lane")?.addEventListener("animationiteration", e => { if (e.target.classList.contains("santa-lane")) $(".santa")?.classList.remove("popped", "stripped"); });

/* ---------- 화면: 참가자 ---------- */
function ranked() {
  // 빙고 수, 칸 수가 같으면 그 점수에 먼저 닿은 사람이 앞. 닿은 시각 = 승인된 인증샷 중 마지막으로 올린 시각(승인이 늦어도 손해 없게 올린 시각으로 본다)
  const reached = pid => Object.values(subsOf(pid)).reduce((t, s) => s.status === "approved" ? Math.max(t, Date.parse(s.created_at) || 0) : t, 0);
  const rows = state.players.map(p => ({ p, ...score(p.id), at: reached(p.id) }))
    .sort((a, b) => b.lines.length - a.lines.length || b.done.size - a.done.size || a.at - b.at || a.p.nickname.localeCompare(b.p.nickname, "ko"));
  rows.forEach((r, i) => {
    const prev = rows[i - 1];
    r.rank = prev && prev.lines.length === r.lines.length && prev.done.size === r.done.size && prev.at === r.at ? prev.rank : i + 1;
  });
  return rows;
}

function rosterHtml(rows) {
  return `<ol class="roster">${rows.map(r => `
    <li class="${state.me && state.me.id === r.p.id ? "me" : ""}"><a href="#/u/${esc(r.p.id)}/bingo">
      <span class="rank">${r.rank}</span>
      <span class="mini" aria-hidden="true">${CELLS.map((_, i) => `<i class="${r.done.has(i) ? "on" : ""}"></i>`).join("")}</span>
      <span class="who">${esc(r.p.nickname)}</span>
      <span class="num">${r.lines.length ? `<b>${r.lines.length}</b>빙고<small>${r.done.size}칸</small>` : `<b>${r.done.size}</b>칸<small class="dim">0빙고</small>`}</span>
    </a></li>`).join("")}</ol>`;
}

// 시상대: 2등-1등-3등. 비상구 픽토그램 같은 달리는 사람.
// 관절(어깨·팔꿈치·엉덩이·무릎·목)을 따로 그린 직접 만든 그림이라, 누르면 팔다리가 따로 움직이며 춤춘다.
// 자세 = [몸 기울기, 앞다리, 앞무릎, 뒷다리, 뒷무릎, 앞팔, 앞팔꿈치, 뒷팔, 뒷팔꿈치, 고개, 뜀 높이, 옆걸음] (각도는 도, 앞쪽이 +)
const FIG = { thigh: 20, shin: 20, cap: 4.5 };
const POSE_RUN = [12, 45, -45, -22, -62, 50, 62, -72, 72, 0, 0, 0];
const POSE_V = [0, 17, 0, -17, 0, 150, 14, -150, -14, 0, 0, 0];
const POSE_SWAY_R = [10, 40, -36, -40, 36, 96, 70, -158, -8, 10, 0, 4];
const POSE_SWAY_L = [-10, 40, -36, -40, 36, 158, 8, -96, -70, -10, 0, -4];
const POSE_POINT_R = [-7, 9, 0, -30, 52, 138, 0, -42, -86, 12, 0, 2];
const POSE_POINT_L = [7, 30, -52, -9, 0, 42, 86, -138, 0, -12, 0, -2];
const hop = (p, h) => { const q = p.slice(); q[10] = h; return q; };
// 상품 껴안기: 똑바로 서서 상품을 가슴에 꼭 안고 가만히 있는다 (제가 정한 값)
const POSE_HUG = [4, 4, 0, -4, 0, 70, 78, 60, 88, 22, 0, 0];
const hugPose = () => POSE_HUG;
// 껴안는 상품 그림 (몸 기울기와 상관없이 늘 수평). 1등 노다005, 2·3등은 미정이라 물음표 상자
const HUG_PRIZE = {
  1: `<image href="../assets/prize-norda005.webp" x="1" y="-43" width="46" height="20.8" preserveAspectRatio="xMidYMid meet"/>`,
  2: `<g class="pf-gift"><rect x="4" y="-43" width="24" height="23" rx="3"/><text x="22" y="-33">?</text></g>`,
  3: `<g class="pf-gift"><rect x="4" y="-43" width="24" height="23" rx="3"/><text x="22" y="-33">?</text></g>`,
};
// [시점(0~1), 자세]
const DANCE = [
  [0, POSE_RUN], [.07, hop(POSE_V, 9)], [.15, POSE_SWAY_R], [.22, hop(POSE_V, 5)], [.30, POSE_SWAY_L], [.37, hop(POSE_V, 5)], [.45, POSE_SWAY_R],
  [.53, hop(POSE_POINT_R, 4)], [.59, POSE_POINT_R], [.66, hop(POSE_POINT_L, 4)], [.72, POSE_POINT_L], [.79, hop(POSE_POINT_R, 4)], [.84, POSE_POINT_R],
  [.92, hop(POSE_V, 12)], [1, POSE_RUN],
];
const DANCE_MS = 2600, DANCE_SPIN = [.84, .98]; // 마지막에 뛰어오르며 한 바퀴
const rad = d => d * Math.PI / 180;
// 발끝이 닿는 높이(엉덩이 기준). 두 다리 중 낮은 쪽.
const footY = (p, L = 1) => L * Math.max(...[[p[1], p[2]], [p[3], p[4]]].map(([t, k]) => FIG.thigh * Math.cos(rad(t)) + FIG.shin * Math.cos(rad(t + k))));
const FIG_GROUND = footY(POSE_RUN) + FIG.cap;
const r1 = n => Math.round(n * 10) / 10;
// 자세를 관절별 transform 값으로
function figJoints(p, spin = 1, k = 1, L = 1) { // L: 다리 길이 배수. p[12]가 있으면 엉덩이 높이를 그 값으로 고정(달리기)
  const fy = p[12] ? p[12] * L : footY(p, L);
  return {
    root: `translate(${r1(p[11])} ${r1(FIG_GROUND - FIG.cap * k - fy * k - p[10])}) scale(${r1(spin * 100) / 100} 1)`,
    lean: `rotate(${r1(p[0])})`,
    tA: `rotate(${r1(-p[1])})`, kA: `translate(0 ${r1(FIG.thigh * L)}) rotate(${r1(-p[2])})`,
    tB: `rotate(${r1(-p[3])})`, kB: `translate(0 ${r1(FIG.thigh * L)}) rotate(${r1(-p[4])})`,
    aA: `translate(0 -27) rotate(${r1(-p[5])})`, eA: `translate(0 15) rotate(${r1(-p[6])})`,
    aB: `translate(0 -27) rotate(${r1(-p[7])})`, eB: `translate(0 15) rotate(${r1(-p[8])})`,
    head: `rotate(${r1(p[9])} 0 -30)`,
    unlean: `rotate(${r1(-p[0])} 20 -31)`,
  };
}
// 시상대 소품: 거북이 등딱지(등 뒤), 왕관(머리 위). 닉네임으로 붙인다.
const FIG_PROPS = { shell: ["김종성"], crown: ["이계숙"], alien: ["박세진"], round: ["이지나"], cat: ["자미에"], deer: ["성종혁"], longleg: ["조태성"], santa: ["김욱"], stroller: ["김욱"] };
const LONG_LEG = 2.6; // 다리 길이 배수 (조태성)
const SHELL = `<g class="pf-shell"><ellipse cx="-11" cy="-16" rx="10.5" ry="17.5"/><path d="M-11 -22.5l-5 3.2v6.6l5 3.2 5-3.2v-6.6zM-11 -22.5v-6M-16 -19.3l-4.5-2.5M-16 -12.7l-4.5 2.7M-11 -9.5v6M-6 -12.7l4 2.5M-6 -19.3l4-2.5"/></g>`;
const CROWN = `<path class="pf-crown" d="M-9.5 -49l-2-13 6 6 5.5-9.5 5.5 9.5 6-6-2 13z"/>`;
// 외계인 머리: 넓적한 머리 + 더듬이 두 개
const ALIEN = `<g class="pf-alien"><path class="pf-ant" d="M-4 -50l-5 -9M4 -50l5 -9"/><circle cx="-9.5" cy="-60" r="2.4"/><circle cx="9.5" cy="-60" r="2.4"/><ellipse cx="0" cy="-42" rx="11" ry="9"/></g>`;
// 검은 고양이: 뾰족한 귀 두 개 + 엉덩이에서 말려 올라가는 꼬리
const CAT_EARS = `<path class="pf-ear" d="M-7.6 -45.5l-1.2-10.5 6.6 5.2zM7.6 -45.5l1.2-10.5-6.6 5.2z"/>`;
const CAT_TAIL = `<path class="pf-tail" d="M-3 -3c-11 3-21-1-22.5-11-.6-4.5 1-8 3.8-9.5"/>`;
// 노루: 짧은 뿔(가지 셋) + 옆으로 난 둥근 귀 + 짧은 꼬리
const DEER_HEAD = `<path class="pf-antler" d="M-3.5 -49.5l-2.5-11.5M-5 -55.5l-4.5-2.5M-6 -61l-1.5-4M3.5 -49.5l2.5-11.5M5 -55.5l4.5-2.5M6 -61l1.5-4"/><ellipse class="pf-ear" cx="-10" cy="-48.5" rx="4.6" ry="3" transform="rotate(-28 -10 -48.5)"/><ellipse class="pf-ear" cx="10" cy="-48.5" rx="4.6" ry="3" transform="rotate(28 10 -48.5)"/>`;
const DEER_TAIL = `<path class="pf-ear" d="M-4 -4.5l-6.5-3.5 2 6z"/>`;
// 산타모자: 머리 위에 비스듬히 얹는다 (빨간 모자 + 흰 챙 + 흰 방울)
const SANTA = `<g class="pf-santa"><path class="pf-hat" d="M-8.4 -47.5C-8.6 -57 -2 -63 4.5 -61.5C9.5 -60.4 12.8 -57.4 14.2 -53.6C11.2 -55 9.2 -52.2 8.6 -47.5z"/><ellipse class="pf-brim" cx="0" cy="-47.6" rx="10" ry="3.1"/><circle class="pf-pom" cx="14.6" cy="-52.4" r="3.2"/></g>`;
// 유모차(김욱): 달리는 사람 앞에서 밀고 간다. 손잡이 높이는 팔 자세와 맞춘 값 (제가 정한 값)
const PUSH_X = 30; // 손잡이 위치(엉덩이에서 앞으로)
const STROLLER = () => {
  const gy = r1(FIG_GROUND - FIG.cap), hy = r1(gy - RUN_REACH - 9), wr = 5.6, wy = r1(FIG_GROUND - wr - 1.4), x0 = PUSH_X + 20;
  const wheel = cx => `<g transform="translate(${cx} ${wy})"><circle class="pf-tire" r="${wr}"/><g class="pf-spin"><path class="pf-spoke" d="M-${wr - 1.4} 0H${wr - 1.4}M0 -${wr - 1.4}V${wr - 1.4}"/></g></g>`;
  return `<g class="pf-stroller"><path d="M${PUSH_X - 3} ${hy}H${PUSH_X + 3}"/><path d="M${PUSH_X} ${hy}L${x0 - 9} ${r1(wy - 8)}"/><path class="pf-bed" d="M${x0 - 11} ${r1(wy - 11)}H${x0 + 12}C${x0 + 12} ${r1(wy - 4)} ${x0 + 6} ${r1(wy - 1)} ${x0 - 2} ${r1(wy - 1)}C${x0 - 8} ${r1(wy - 1)} ${x0 - 11} ${r1(wy - 5)} ${x0 - 11} ${r1(wy - 11)}z"/><circle class="pf-baby" cx="${x0 + 3.5}" cy="${r1(wy - 14.8)}" r="4.8"/><path class="pf-hood" d="M${x0 - 11} ${r1(wy - 11)}C${x0 - 11} ${r1(wy - 25)} ${x0 + 3} ${r1(wy - 26)} ${x0 + 3} ${r1(wy - 11)}z"/><path d="M${x0 - 2} ${r1(wy - 1)}V${wy}"/>${wheel(x0 - 8)}${wheel(x0 + 9)}</g>`;
};
// 밀 때는 두 팔을 앞으로 뻗어 손잡이를 잡는다
const pushArms = p => { const q = p.slice(); q[5] = 76; q[6] = -16; q[7] = 72; q[8] = -12; q[10] = Math.min(q[10], 1.5); return q; };
const figProps = name => Object.keys(FIG_PROPS).filter(k => FIG_PROPS[k].some(n => (name || "").includes(n)));
const SD = .6; // SD(2등신) 몸: 팔다리·몸통을 줄이고 머리를 키운다
const PODIUM_FIG = (name = "", prize = 0) => {
  const hug = !!prize, props = figProps(name), round = props.includes("round"), sd = round || props.includes("sd"), k = sd ? SD : 1;
  const L = props.includes("longleg") ? LONG_LEG : 1, up = r1(footY(POSE_RUN) * (L - 1));
  const push = !hug && props.includes("stroller");
  const j = figJoints(hug ? POSE_HUG : push ? pushArms(POSE_RUN) : POSE_RUN, 1, k, L), g = (key, inner) => `<g data-j="${key}" transform="${j[key]}">${inner}</g>`;
  const sc = inner => sd ? `<g transform="scale(${SD})">${inner}</g>` : inner;
  const leg = s => g("t" + s, `<path d="M0 0v${FIG.thigh * L}"/>` + g("k" + s, `<path d="M0 0v${FIG.shin * L}"/>`));
  const arm = s => g("a" + s, `<path d="M0 0v15"/>` + g("e" + s, `<path d="M0 0v14"/>`));
  // 머리를 목에 살짝 붙인다 (원래 위치에서 3.5 내림)
  const face = round ? `<circle cx="0" cy="-44" r="15"/><circle cx="-11" cy="-55" r="5"/><circle cx="11" cy="-55" r="5"/>` : sd ? `<circle cx="0" cy="-45" r="21"/>` : props.includes("alien") ? ALIEN : `<circle cx="0" cy="-42.5" r="8"/>` + (props.includes("cat") ? CAT_EARS : "") + (props.includes("deer") ? DEER_HEAD : "");
  const head = `<g transform="translate(0 ${sd ? 0 : 3.5})">${face + (props.includes("crown") ? CROWN : "") + (props.includes("santa") ? SANTA : "")}</g>`;
  const body = g("lean", sc(arm("B") + (props.includes("cat") ? CAT_TAIL : "") + (props.includes("deer") ? DEER_TAIL : "") + (props.includes("shell") ? SHELL : "") + (round ? `<ellipse class="pf-body" cx="0" cy="-14" rx="16" ry="17"/>` : `<path class="pf-torso" d="M0 -1v-26"/>`) + (hug ? g("unlean", HUG_PRIZE[prize]) : "") + g("head", head) + arm("A")));
  const vb = hug ? `-18 ${r1(FIG_GROUND - 91)} 66 91` : `-30 ${r1(FIG_GROUND - 91 - up)} 60 ${r1(91 + up)}`;
  const svg = `<svg viewBox="${vb}" aria-hidden="true">${g("root", sc(leg("B") + leg("A")) + body)}${push ? STROLLER() : ""}</svg>`;
  return `<span class="pod-fig${hug ? " hug" : ""}${sd ? " sd" : ""}${props.includes("cat") ? " cat" : ""}"${sd ? ` data-k="${SD}"` : ""}${L !== 1 ? ` data-l="${L}"` : ""}${push ? " data-push" : ""} role="button" tabindex="0" aria-label="춤추기">${svg}</span>`;
};
function figApply(fig, p, spin) {
  if (fig.hasAttribute("data-push") && !fig.classList.contains("dance")) p = pushArms(p);
  const j = figJoints(p, spin, +(fig.dataset.k || 1), +(fig.dataset.l || 1));
  fig.querySelectorAll("[data-j]").forEach(el => el.setAttribute("transform", j[el.dataset.j]));
}
const figRaf = new WeakMap();
function podDance(fig) {
  cancelAnimationFrame(figRaf.get(fig));
  fig.classList.add("dance");
  const done = () => { fig.classList.remove("dance"); figApply(fig, fig.classList.contains("hug") ? POSE_HUG : POSE_RUN, 1); };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // 움직임을 줄인 기기: 만세 자세로 잠깐 섰다가 돌아온다
    figApply(fig, POSE_V, 1); clearTimeout(fig._t); fig._t = setTimeout(done, 1200);
    return;
  }
  const t0 = performance.now(), ease = u => (1 - Math.cos(Math.PI * u)) / 2;
  const step = now => {
    const t = Math.min(1, (now - t0) / DANCE_MS);
    if (!fig.isConnected) return;
    if (t >= 1) return done();
    let i = 1; while (DANCE[i][0] < t) i++;
    const [ta, a] = DANCE[i - 1], [tb, b] = DANCE[i], u = ease((t - ta) / (tb - ta));
    const s = (t - DANCE_SPIN[0]) / (DANCE_SPIN[1] - DANCE_SPIN[0]);
    figApply(fig, a.map((v, n) => v + (b[n] - v) * u), s > 0 && s < 1 ? Math.cos(2 * Math.PI * ease(s)) : 1);
    figRaf.set(fig, requestAnimationFrame(step));
  };
  figRaf.set(fig, requestAnimationFrame(step));
}
// 빙고 한 줄마다 나비 한 마리가 사람 둘레를 날아다닌다 (7x7은 가로 7 + 세로 7 + 대각선 2 = 최대 16마리)
const WING = `<path d="M11.6 11.6C10.6 5.4 5.6 1.2 2.4 2.6-.4 4 1.4 11.4 11.6 12.2z"/><path d="M11.6 12C6 12 3 14.6 4 17.8 5.2 21.2 10.6 19.2 11.6 12z"/>`;
const FLY = `<svg viewBox="0 0 24 21" aria-hidden="true"><g class="fl-w">${WING}</g><g transform="matrix(-1 0 0 1 24 0)"><g class="fl-w">${WING}</g></g><path class="fl-b" d="M12 8.5v7.5M12 8.5l-2-4M12 8.5l2-4"/></svg>`;
// [가운데에서 옆으로, 바닥에서 위로, 기울기]. 앞 두 값은 나비 크기의 배수. 사람 얼굴과 상품을 가리지 않는 자리 (제가 정한 값)
const FLY_AT = [[-1.1, 2.5, -18], [-2, 1.5, 14], [-1.9, 3.5, -8], [.1, 4.5, 20], [-1, .4, 24], [2, 4.2, -16], [-1, 4.5, 10], [-2.1, .3, -20], [1.1, 5.2, -10], [-2.2, 5, 18], [-.2, 5.7, -22], [2.3, 5.5, 14], [-1.4, 6, 8], [.8, 6.4, 22], [-2.5, 2.6, -14], [2, 6.9, -8]];
const fliesHtml = n => {
  const k = Math.min(n, FLY_AT.length);
  if (!k) return "";
  return `<span class="pod-flies" role="img" aria-label="빙고 ${n}개, 나비 ${k}마리">${FLY_AT.slice(0, k).map(([x, y, a], i) =>
    `<span class="fly${x > -.5 ? " up" : ""}" style="--x:${x};--y:${y};--a:${a}deg;--r:${((i * .37) % 1).toFixed(2)}">${FLY}</span>`).join("")}</span>`;
};
// 시상대 사람은 늘 제자리에서 달린다 (춤출 때만 멈춤)
// 한 다리의 달리기 한 주기: [시점(0~1), 허벅지, 무릎]. 착지 → 버팀 → 밀기 → 차올리기 → 접어서 앞으로 → 뻗기 (제가 정한 값)
// 다른 다리는 반 주기 늦게, 팔은 반대쪽 다리와 같이 흔든다. 두 발이 다 뜨는 순간에 몸이 가장 높다.
const RUN_LEG = [[0, 32, -12], [.125, 6, -44], [.25, -20, -18], [.375, -38, -46], [.5, -30, -104], [.625, 12, -122], [.75, 50, -96], [.875, 48, -32]];
const RUN_HOP = 5, RUN_LEAN = 14, RUN_REACH = 35.6; // RUN_REACH: 달릴 때 엉덩이~발 높이(고정)
const runLeg = ph => { // 주기가 도는 캣멀롬 보간으로 부드럽게
  ph = ((ph % 1) + 1) % 1;
  const n = RUN_LEG.length, i = Math.floor(ph * n), u = ph * n - i, at = k => RUN_LEG[((k % n) + n) % n];
  const cr = c => { const [a, b, d, e] = [at(i - 1)[c], at(i)[c], at(i + 1)[c], at(i + 2)[c]]; return .5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u); };
  return [cr(1), cr(2)];
};
function runPose(ph) {
  const w = 2 * Math.PI * ph, [tA, kA] = runLeg(ph), [tB, kB] = runLeg(ph + .5);
  const swing = Math.cos(w - 2 * Math.PI * .375); // 팔 A는 다리 A가 가장 뒤로 갔을 때 가장 앞으로
  // 엉덩이 높이는 다리 모양 대신 따로 정한다: 버틸 때 가장 낮고, 두 발이 뜬 사이(걸음마다 한 번) 솟는다
  const s = (((2 * ph - .2) % 1) + 1) % 1, up = Math.sin(Math.PI * Math.min(1, Math.max(0, (s - .15) / .7))) ** 2;
  return [RUN_LEAN + 2 * Math.cos(2 * w), tA, kA, tB, kB, 6 + 58 * swing, 78 + 14 * swing, 6 - 58 * swing, 78 - 14 * swing, -3 + 2 * Math.cos(2 * w), RUN_HOP * up, 0, RUN_REACH];
}
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const STRIDE = 620, HUG_MS = 1100; // 두 걸음(한 주기)·볼 비비기 한 번 시간(ms), 제가 정한 값
  const tick = now => {
    if (!document.hidden) {
      const figs = document.querySelectorAll(".pod-fig:not(.dance)");
      // 세 사람이 똑같이 움직이지 않게 자리마다 박자를 조금 어긋나게
      figs.forEach((f, i) => figApply(f, f.classList.contains("hug") ? hugPose(now / HUG_MS + i * .37) : runPose(now / STRIDE + i * .37), 1));
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
// 올빙고(모든 칸 완성) 1등 머리 위 불꽃놀이. 자리·색·박자는 제가 정한 값
const FW_COLORS = ["var(--track)", "var(--sun)", "var(--lake)", "var(--cream)", "#ff7aa8", "var(--peach)"];
const FW_BURSTS = [[18, 46, 0], [80, 34, .55], [48, 8, 1.1], [6, 14, 1.75], [92, 4, 2.3], [34, 30, 2.9], [66, 52, 3.4]]; // [가로 %, 높이 %, 시작(초)]
const fireworksHtml = () => `<span class="fw" aria-hidden="true">${FW_BURSTS.map(([x, y, d], b) => {
  const c = FW_COLORS[b % FW_COLORS.length], c2 = FW_COLORS[(b + 2) % FW_COLORS.length], n = 14 + (b % 3) * 2;
  const sparks = Array.from({ length: n }, (_, i) => `<i style="--a:${r1(360 / n * i + b * 9)}deg;--c:${i % 2 ? c2 : c}"></i>`).join("");
  return `<span class="fw-b" style="left:${x}%;top:${y}%;--dl:${d}s;--sz:${(.85 + (b % 3) * .2).toFixed(2)}"><b class="fw-rk" style="--c:${c}"></b><b class="fw-fl"></b>${sparks}</span>`;
}).join("")}</span>`;
function podiumHtml(rows) {
  const top = rows.filter(r => r.done.size > 0 && r.rank <= 3).slice(0, 3);
  const slot = (r, place) => r ? `<div class="pod pod-${place}${place === 1 && r.done.size >= CELLS.length ? " allbingo" : ""}">
      <span class="pod-stage">${place === 1 && r.done.size >= CELLS.length ? fireworksHtml() : ""}${PODIUM_FIG(r.p.nickname, place)}${fliesHtml(r.lines.length)}</span>
      <a class="pod-step" href="#/u/${esc(r.p.id)}/bingo">
        <b class="pod-rank">${r.rank}</b>
        <span class="pod-name">${esc(r.p.nickname)}</span>
        <span class="pod-score">${r.lines.length ? `<b>${r.lines.length}</b>빙고` : `<b>${r.done.size}</b>칸`}</span>
      </a>
    </div>` : `<div class="pod pod-${place} pod-open">
      <span class="pod-stage">${PODIUM_FIG("", place)}</span>
      <span class="pod-step"><b class="pod-rank">${place}</b><span class="pod-name">비어 있음</span></span>
    </div>`;
  return `<div class="podium" aria-label="1~3등">${slot(top[1], 2)}${slot(top[0], 1)}${slot(top[2], 3)}</div>`;
}

// 빙고판 아래에 붙는 현재 랭킹 (위에서 10명 + 내 순위)
function rankingHtml() {
  const rows = ranked(), TOP = 10;
  const top = rows.slice(0, TOP);
  const mine = state.me ? rows.find(r => r.p.id === state.me.id) : null;
  if (mine && !top.includes(mine)) top.push(mine);
  return `<section class="ranking">
    <h2>현재 랭킹</h2>
    <p class="rank-tie">동점이면 인증샷을 먼저 올린 순</p>
    ${podiumHtml(rows)}
    ${rosterHtml(top)}
    ${rows.length > TOP ? `<p class="more"><a href="#/all">참가자 ${rows.length}명 모두 보기</a></p>` : ""}
  </section>`;
}

function viewAll() {
  const rows = ranked();
  $("#app").innerHTML = `
    <section class="dg-head bib bib-mini">${PINS}${shareBtn()}
      <div>
        <h1>${TAB_BINGO}현재 랭킹</h1>
        <p class="lede">참가자 ${rows.length}명</p>
      </div>
    </section>
    ${rows.length ? rosterHtml(rows)
    : `<p class="empty">아직 참가자가 없습니다. <a href="#/">첫 번째로 가입하기</a></p>`}`;
}

function viewUser(path) {
  if (LV) { LV.view(path); return; }
  const pid = path.split("/")[0], p = state.players.find(p => p.id === pid);
  if (!p) { $("#app").innerHTML = `<p class="empty">없는 참가자입니다. <a href="#/all">참가자 목록으로</a></p>`; return; }
  const mine = !!state.me && state.me.id === pid;
  $("#app").innerHTML = `
    <section class="dg-head bib bib-mini">${PINS}
      <div>
        <h1>${TAB_BINGO}${esc(p.nickname)} 님의 빙고판</h1>
        ${tallyHtml(pid)}
      </div>
    </section>
    ${boardHtml(pid, mine)}
    <p class="hint">칸을 누르면 인증샷을 볼 수 있습니다.</p>
    ${rankingHtml()}`;
  bindBoard($("#app"));
}

// 개인 페이지(level.js)의 기록 칸에 들어가는 빙고판
function userBingo(el, pid) {
  if (E496 && E496.bingoOff() && !score(pid).done.size) { el.innerHTML = state.me && state.me.id === pid ? "" : `<p class="empty">아직 열린 빙고 기록이 없습니다.</p>`; return; }
  el.innerHTML = `<h2>미션 빙고</h2>${tallyHtml(pid)}${boardHtml(pid, !!state.me && state.me.id === pid)}<p class="hint">칸을 누르면 인증샷을 볼 수 있습니다.</p>`;
  bindBoard(el);
}

/* ---------- 화면: 운영진 ---------- */
async function viewAdmin() {
  const app = $("#app");
  if (!state.adminToken || !(await api.adminCheck(state.adminToken).catch(() => false))) {
    state.adminToken = ""; sessionStorage.removeItem("stb-bingo-admin");
    const isSet = await api.adminIsSet().catch(() => true);
    app.innerHTML = `
      <h1>운영진 확인 화면</h1>
      <form id="admin-form" class="enter">
        <label>${isSet ? "운영진 비밀번호" : "운영진 비밀번호 정하기"}
          ${pwField("pass", isSet ? "" : "10자 이상", isSet ? "current-password" : "new-password", isSet ? 1 : 10)}</label>
        ${isSet ? "" : `<p class="small">아직 운영진 비밀번호가 없습니다. 지금 넣는 값이 운영진 비밀번호가 되고, 나중에 화면에서는 바꿀 수 없습니다.</p>`}
        <button class="btn" id="admin-go">${isSet ? "들어가기" : "비밀번호 정하고 들어가기"}</button>
      </form>`;
    bindPw(app);
    $("#admin-form").onsubmit = e => {
      e.preventDefault(); const pass = e.target.pass.value;
      busy($("#admin-go"), async () => {
        const token = isSet ? await api.adminLogin(pass) : await api.adminInit(pass);
        state.adminToken = token; sessionStorage.setItem("stb-bingo-admin", token); route();
      });
    };
    return;
  }
  const name = id => (state.players.find(p => p.id === id) || {}).nickname || "?";
  const count = st => state.subs.filter(s => s.status === st).length;
  const list = state.subs.filter(s => s.status === state.adminFilter)
    .sort((a, b) => a.created_at < b.created_at ? -1 : 1);
  const emptyMsg = { pending: "확인할 인증샷이 없습니다.", approved: "승인한 인증샷이 없습니다.", rejected: "반려한 인증샷이 없습니다." }[state.adminFilter];
  const head = `
    <section class="mine-head"><h1>운영진 화면</h1><button type="button" class="linkish" id="admin-out">운영진 나가기</button></section>
    <div class="seg dark" role="tablist" aria-label="운영진 메뉴">
      <button type="button" role="tab" data-tab="review" aria-pressed="${state.adminTab === "review"}">인증샷 확인</button>
      <button type="button" role="tab" data-tab="members" aria-pressed="${state.adminTab === "members"}">가입자 관리</button>
      <button type="button" role="tab" data-tab="gpx" aria-pressed="${state.adminTab === "gpx"}">GPX</button>
      <button type="button" role="tab" data-tab="notify" aria-pressed="${state.adminTab === "notify"}">알림</button>
      ${E496 ? `<button type="button" role="tab" data-tab="e496" aria-pressed="${state.adminTab === "e496"}">496</button>` : ""}
    </div>
    ${(state.films || []).some(f => f.status !== "approved") ? `<p class="small adm-note"><a href="#/">승인을 기다리는 영상 ${(state.films || []).filter(f => f.status !== "approved").length}편. 홈 영상 줄에서 눌러 승인합니다.</a></p>` : ""}`;
  const bindHead = () => {
    $("#admin-out").onclick = () => { api.logout(state.adminToken).catch(() => {}); state.adminToken = ""; sessionStorage.removeItem("stb-bingo-admin"); location.hash = "#/"; };
    app.querySelectorAll("[data-tab]").forEach(b => (b.onclick = () => { state.adminTab = b.dataset.tab; viewAdmin(); }));
  };
  if (state.adminTab === "members") {
    app.innerHTML = head + membersHtml(); bindHead(); bindMembers(app);
    // 카카오 연결 현황은 운영진만 볼 수 있어 따로 받는다
    api.adminUnlinked(state.adminToken).then(ids => {
      const was = state.unlinked && [...state.unlinked].sort().join();
      state.unlinked = new Set(ids || []);
      if (was !== [...state.unlinked].sort().join() && state.adminTab === "members" && location.hash === "#/admin") viewAdmin();
    }).catch(() => {});
    return;
  }
  if (state.adminTab === "notify") {
    app.innerHTML = `${head}
      <h2 class="adm-h2">승인 요청 푸시 알림</h2>
      <p class="small adm-note">새 인증샷·영상 제보가 올라오면 켜 둔 기기로 푸시 알림이 갑니다. 받고 싶은 운영진이 각자 자기 기기에서 한 번 켜면 됩니다. 아이폰은 먼저 홈 화면에 추가한 앱(서트방)에서 열어야 합니다.</p>
      <div id="pu-box"></div>
      <ul class="members" id="pu-list"></ul>`;
    bindHead();
    pushPanel();
    return;
  }
  if (state.adminTab === "e496" && E496) {
    app.innerHTML = `${head}<div id="e496-adm"></div>`; bindHead();
    E496.admin($("#e496-adm"), () => { const y = scrollY; viewAdmin().then(() => window.scrollTo(0, y)); });
    return;
  }
  if (state.adminTab === "gpx") {
    const list = openGpxs().sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    const gone = (state.gpx || []).filter(g => g.status === "removed").sort((a, b) => (a.removed_at < b.removed_at ? 1 : -1));
    app.innerHTML = `${head}
      <div class="adm-places"><p class="small adm-note">${SHOP} 서트방 주민 가게 ${(state.places || []).length}곳. 넣은 가게는 GPX 탭 지도에 핀으로 보입니다. 빼거나 고치려면 지도에서 핀을 누릅니다.</p><button type="button" class="btn" id="adm-place-new">가게 넣기</button>
        ${(state.places || []).length ? `<details class="adm-people"><summary>가게별 일하는 사람 적기</summary><ul class="adm-people-list">${[...state.places].sort((a, b) => a.name.localeCompare(b.name, "ko")).map(p => `
          <li><b>${esc(p.name)}</b><input data-ppl="${esc(p.id)}" maxlength="60" autocomplete="off" value="${esc(p.people || "")}" placeholder="예: 홍길동, 김서트" aria-label="${esc(p.name)} 일하는 사람"><button type="button" class="btn ghost small-btn" data-pplgo="${esc(p.id)}">저장</button></li>`).join("")}</ul></details>` : ""}</div>
      <p class="small adm-note">공개 중인 GPX ${list.length}개. 내리면 목록에서 빠지고, 올린 사람 알림에 사유가 보입니다.</p>
      ${list.length ? `<ul class="members">${list.map(g => `
        <li>
          <div><b>${esc(g.title)}</b><span>${esc(nickOf(g.player_id))} · ${kmText(g.distance_km)} · ${esc(g.area)} · ${new Date(g.created_at).toLocaleDateString("ko-KR", { month: "numeric", day: "numeric" })} 올림</span></div>
          <span class="adm-btns"><a class="btn ghost small-btn" href="#/gpx/${esc(g.id)}">보기</a><button type="button" class="btn ghost small-btn" data-gpxrm="${esc(g.id)}">내리기</button></span>
        </li>`).join("")}</ul>` : `<p class="empty">올라온 GPX가 없습니다.</p>`}
      ${gone.length ? `<details class="danger"><summary>내린 GPX ${gone.length}개</summary><ul class="dz-list">${gone.map(g => `<li>${esc(g.title)} (${esc(nickOf(g.player_id))}) · ${esc(g.removed_reason || "")}</li>`).join("")}</ul></details>` : ""}`;
    bindHead();
    $("#adm-place-new").onclick = () => openPlaceForm();
    app.querySelectorAll("[data-pplgo]").forEach(b => (b.onclick = () => {
      const p = placeOf(b.dataset.pplgo), inp = app.querySelector(`[data-ppl="${b.dataset.pplgo}"]`);
      if (!p || !inp) return;
      busy(b, async () => { await api.placeEdit(state.adminToken, p.id, { category: p.category || "", note: p.note || "", people: inp.value.trim() }); p.people = inp.value.trim(); toast(`${p.name} 저장했습니다`); });
    }));
    app.querySelectorAll("[data-ppl]").forEach(i => (i.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); app.querySelector(`[data-pplgo="${i.dataset.ppl}"]`).click(); } }));
    app.querySelectorAll("[data-gpxrm]").forEach(b => (b.onclick = () => { const g = openGpxs().find(x => x.id === b.dataset.gpxrm); if (g) openGpxRemove(g); }));
    return;
  }
  app.innerHTML = `${head}
    <div class="tabs" role="tablist">
      ${["pending", "approved", "rejected"].map(st => `<button type="button" role="tab" data-f="${st}" aria-selected="${state.adminFilter === st}">${{ pending: "확인할 것", approved: "승인함", rejected: "반려함" }[st]} ${count(st)}</button>`).join("")}
    </div>
    ${list.length ? `<ul class="queue">${list.map(s => `
      <li data-id="${esc(s.id)}">
        <a href="${esc(s.photo_url)}" target="_blank" rel="noopener"><img src="${esc(thumbOf(s.photo_url))}" data-full="${esc(s.photo_url)}" alt="${esc(name(s.player_id))}의 인증샷" loading="lazy" decoding="async"></a>
        <div class="q-body">
          <p class="q-who">${esc(name(s.player_id))}</p>
          <p class="q-what">${esc(cellName(s.cell))}</p>
          <p class="small">${new Date(s.created_at).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })} 올림${s.reject_reason ? ` / ${s.status === "approved" ? "코멘트" : "반려 사유"}: ${esc(s.reject_reason)}` : ""}</p>
          <div class="q-act">
            ${s.status !== "approved" ? `<button type="button" class="btn" data-act="approved">승인</button>` : ""}
            ${s.status !== "rejected" ? `<button type="button" class="btn ghost" data-act="rejected">반려</button>` : ""}
            ${s.status !== "pending" ? `<button type="button" class="linkish" data-act="pending">확인 전으로 되돌리기</button>` : ""}
            <button type="button" class="btn ghost q-del" data-subdel="${esc(s.id)}">지우기</button>
          </div>
        </div>
      </li>`).join("")}</ul>` : `<p class="empty">${emptyMsg}</p>`}`;
  bindHead();
  app.querySelectorAll("[data-f]").forEach(b => (b.onclick = () => { state.adminFilter = b.dataset.f; viewAdmin(); }));
  app.querySelectorAll("[data-subdel]").forEach(b => {
    let armed = false;
    b.onclick = () => {
      if (!armed) { armed = true; b.classList.add("armed"); b.textContent = "한 번 더 누르면 삭제"; return; }
      busy(b, async () => { await api.adminDeleteSub(state.adminToken, b.dataset.subdel); await refresh(); viewAdmin(); toast("인증샷을 지웠습니다"); });
    };
  });
  app.querySelectorAll("[data-act]").forEach(b => (b.onclick = () => {
    const id = b.closest("li").dataset.id, act = b.dataset.act;
    const run = (btn, reason) => busy(btn, async () => {
      await api.review(state.adminToken, id, act, reason); await refresh(); $("#dlg").close(); viewAdmin();
      toast({ approved: "승인했습니다", rejected: "반려했습니다", pending: "확인 전으로 되돌렸습니다" }[act]);
    });
    if (act === "pending") return run(b, null);
    const dlg = $("#dlg"), s = state.subs.find(x => x.id === id), ok = act === "approved";
    dlg.innerHTML = `
      <form class="sheet" id="reject-form">
        <button type="button" class="close" id="reject-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <h2>${ok ? "승인하기" : "반려하기"}</h2>
        <p>${esc(name(s.player_id))} · ${esc(cellName(s.cell))}</p>
        ${ok ? `${proofTag(s.photo_url, "인증샷", "max-height:14rem")}` : ""}
        <label class="field">${ok ? "코멘트" : "반려 사유"}<input name="reason" maxlength="200" placeholder="${ok ? "예: 일출 멋지네요! " : ""}참가자에게 보입니다. 비워 둬도 됩니다" autocomplete="off"></label>
        <button class="btn" id="reject-go">${ok ? "승인하기" : "반려하기"}</button>
      </form>`;
    $("#reject-close").onclick = () => dlg.close();
    $("#reject-form").onsubmit = ev => { ev.preventDefault(); run($("#reject-go"), ev.target.reason.value.trim()); };
    dlg.showModal();
  }));
}

/* ---------- 운영진: 가입자 관리 (삭제·초기화는 단계를 나눠 확인) ---------- */
const footprint = pid => ({
  subs: state.subs.filter(s => s.player_id === pid).length,
  items: state.items.filter(i => i.player_id === pid).length,
  queues: state.queue.filter(q => q.player_id === pid).length,
});

function membersHtml() {
  const rows = [...state.players].sort((a, b) => a.nickname.localeCompare(b.nickname, "ko"));
  return `
    <p class="small adm-note">가입자 ${rows.length}명. 삭제하면 그 사람 인증샷, 두근 물건, 줄 선 기록, GPX가 같이 지워지고 되돌릴 수 없습니다.</p>
    ${state.unlinked ? `<p class="link-sum${state.unlinked.size ? "" : " done"}">${state.unlinked.size ? `카카오 연결 안 함 <b>${state.unlinked.size}명</b>. 비밀번호를 잊은 회원에게는 "연결 코드"를 만들어 전해 주십시오(24시간).` : "모든 회원이 카카오와 연결했습니다. 옛 비밀번호 연결을 닫아도 됩니다."}</p>` : ""}
    ${rows.length ? `<ul class="members">${rows.map(p => { const f = footprint(p.id), un = state.unlinked && state.unlinked.has(p.id); return `
      <li>
        <div><b>${esc(p.nickname)}</b>${un ? `<em class="unlinked">카카오 연결 안 함</em>` : ""}<span>${new Date(p.created_at).toLocaleDateString("ko-KR", { month: "numeric", day: "numeric" })} 가입, 인증샷 ${f.subs}건, 물건 ${f.items}개, 줄 ${f.queues}곳</span></div>
        <span class="adm-btns">${un ? `<button type="button" class="btn ghost small-btn" data-code="${esc(p.id)}">연결 코드</button>` : ""}<button type="button" class="btn ghost small-btn" data-del="${esc(p.id)}">삭제</button></span>
      </li>`; }).join("")}</ul>` : `<p class="empty">가입자가 없습니다.</p>`}
    <section class="thumbs-box">
      <p class="small">예전에 올라온 사진은 목록에서도 원본 크기로 불러와 느립니다. 한 번 눌러 두면 작은 미리보기를 만들어 둡니다.</p>
      <button type="button" class="btn ghost" id="mk-thumbs">사진 미리보기 만들기</button>
    </section>
    <details class="danger">
      <summary>초기화 열기</summary>
      <p class="small">테스트 기록을 비울 때만 씁니다. 지운 기록은 되돌릴 수 없습니다.</p>
      <div class="danger-row">
        <button type="button" class="btn ghost" data-reset="bingo">인증샷 전체 지우기</button>
        <button type="button" class="btn ghost" data-reset="dugeun">두근 물건 전체 지우기</button>
        <button type="button" class="btn ghost" data-reset="shot">사진첩 전체 지우기</button>
        <button type="button" class="btn ghost" data-reset="all">가입자까지 전부 지우기</button>
      </div>
    </details>`;
}

// 확인 창 공통: 1단계 내용 확인 → 2단계 확인 문구를 직접 입력 + 운영진 비밀번호 다시 입력
function openDanger({ title, lines, phrase, action, doneMsg }) {
  const dlg = $("#dlg");
  const step1 = () => {
    dlg.innerHTML = `
      <div class="sheet">
        <button type="button" class="close" id="dz-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <h2>${esc(title)}</h2>
        <ul class="dz-list">${lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul>
        <p class="note is-rejected">되돌릴 수 없습니다.</p>
        <button type="button" class="btn" id="dz-next">확인했습니다</button>
        <button type="button" class="linkish" id="dz-cancel">그만두기</button>
      </div>`;
    $("#dz-close").onclick = $("#dz-cancel").onclick = () => dlg.close();
    $("#dz-next").onclick = step2;
  };
  const step2 = () => {
    dlg.innerHTML = `
      <form class="sheet" id="dz-form" novalidate>
        <button type="button" class="close" id="dz-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <h2>${esc(title)}</h2>
        <label class="field"><span>확인용으로 <b class="dz-phrase">${esc(phrase)}</b> 를 그대로 적어 주십시오</span><input name="phrase" lang="ko" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></label>
        <button type="button" class="btn" id="dz-next2" disabled>다음</button>
        <button type="button" class="linkish" id="dz-cancel">그만두기</button>
      </form>`;
    const f = $("#dz-form"), next = $("#dz-next2");
    $("#dz-close").onclick = $("#dz-cancel").onclick = () => dlg.close();
    f.phrase.oninput = () => { next.disabled = f.phrase.value.trim() !== phrase; };
    f.onsubmit = e => { e.preventDefault(); if (!next.disabled) step3(); };
    next.onclick = step3;
  };
  const step3 = () => {
    dlg.innerHTML = `
      <form class="sheet" id="dz-form" novalidate>
        <button type="button" class="close" id="dz-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <h2>${esc(title)}</h2>
        <label class="field">운영진 비밀번호를 한 번 더${pwField("pass", "", "current-password", 1)}</label>
        <button class="btn danger-go" id="dz-go">${esc(title)}</button>
        <button type="button" class="linkish" id="dz-cancel">그만두기</button>
      </form>`;
    bindPw(dlg);
    const f = $("#dz-form");
    $("#dz-close").onclick = $("#dz-cancel").onclick = () => dlg.close();
    f.onsubmit = e => {
      e.preventDefault();
      if (!f.pass.value) return toast("운영진 비밀번호가 비어 있습니다", true);
      busy($("#dz-go"), async () => { await action(f.pass.value); await refresh(); dlg.close(); if (state.me && !state.players.some(p => p.id === state.me.id)) setMe(null); renderNav(); viewAdmin(); toast(doneMsg); });
    };
  };
  step1(); dlg.showModal();
}

async function makeThumbs(btn) {
  const urls = [...state.subs, ...state.items, ...state.shots].map(x => x.photo_url).filter(u => /\.jpg$/.test(u));
  let made = 0, done = 0;
  btn.disabled = true;
  for (const url of urls) {
    done++; btn.textContent = `미리보기 확인 중 ${done}/${urls.length}`;
    try {
      const head = await fetch(thumbOf(url), { method: "HEAD", cache: "no-store" });
      if (head.ok) continue;
      const full = await (await fetch(url)).blob();
      await api.putThumb(url.slice(BUCKET_PUBLIC().length).replace(/\.jpg$/, "-t.jpg"), await shrink(full, 400, 0.72), state.adminToken);
      made++;
    } catch { /* 하나 실패해도 다음 사진으로 */ }
  }
  btn.disabled = false; btn.textContent = "사진 미리보기 만들기";
  toast(`미리보기 ${made}장을 새로 만들었습니다`);
}

function bindMembers(app) {
  app.querySelectorAll("[data-code]").forEach(b => (b.onclick = () => busy(b, async () => {
    const p = state.players.find(x => x.id === b.dataset.code); if (!p) return;
    const code = await api.adminLinkCode(state.adminToken, p.id), dlg = $("#dlg");
    dlg.innerHTML = `
      <div class="sheet">
        <button type="button" class="close" id="lc-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <h2>${esc(p.nickname)} 님 연결 코드</h2>
        <p class="link-code">${esc(code)}</p>
        <p class="small">24시간 동안 한 번 쓸 수 있습니다. 본인인지 확인한 뒤 전해 주십시오. 회원은 카카오로 시작 → "원래 쓰던 닉네임이 있어요" → "비밀번호를 잊었어요"에서 이 코드를 넣습니다. 다시 만들면 앞의 코드는 못 씁니다.</p>
      </div>`;
    $("#lc-close").onclick = () => dlg.close();
    dlg.showModal();
  })));
  const mk = app.querySelector("#mk-thumbs");
  if (mk) mk.onclick = () => (LIVE ? makeThumbs(mk) : toast("미리보기 모드에서는 필요 없습니다"));
  app.querySelectorAll("[data-del]").forEach(b => (b.onclick = () => {
    const p = state.players.find(x => x.id === b.dataset.del); if (!p) return;
    const f = footprint(p.id);
    openDanger({
      title: "가입자 삭제", phrase: p.nickname, doneMsg: `${p.nickname} 님 삭제 완료`,
      lines: [`가입자: ${p.nickname}`, `인증샷 ${f.subs}건`, `두근 물건 ${f.items}개`, `줄 선 기록 ${f.queues}곳`],
      action: pass => api.adminDeletePlayer(state.adminToken, pass, p.id),
    });
  }));
  app.querySelectorAll("[data-reset]").forEach(b => (b.onclick = () => {
    const scope = b.dataset.reset;
    const cfg = {
      bingo: { title: "인증샷 전체 지우기", phrase: "인증샷 초기화", lines: [`인증샷 ${state.subs.length}건 (승인된 것 포함)`, "모든 빙고판이 빈 판으로 돌아감", "가입자와 두근은 그대로"] },
      dugeun: { title: "두근 물건 전체 지우기", phrase: "두근 초기화", lines: [`두근 물건 ${state.items.length}개`, `줄 선 기록 ${state.queue.length}건`, "가입자와 빙고는 그대로"] },
      shot: { title: "사진첩 전체 지우기", phrase: "사진첩 초기화", lines: [`사진 ${state.shots.length}장`, "2026 서트샷 투표 기록 포함", "가입자, 빙고, 두근은 그대로"] },
      all: { title: "가입자까지 전부 지우기", phrase: "전부 초기화", lines: [`가입자 ${state.players.length}명`, `인증샷 ${state.subs.length}건`, `두근 물건 ${state.items.length}개`, "모두 다시 가입해야 함", "운영진 비밀번호는 그대로"] },
    }[scope];
    openDanger({ ...cfg, doneMsg: "초기화 완료", action: pass => api.adminReset(state.adminToken, pass, scope) });
  }));
}

/* ---------- 사진첩 (2026년 사진 공모전 "올해의 서트샷" 32장 보관) ---------- */
const SHOT_BEST = "8a6340ac-975f-4b5c-b622-3ec332f85e3e"; // 2026 투표 1위(23표). 표 기록은 DB bingo_shot_votes에 그대로 있다
// 미리보기 모드에서만 시각을 바꿔 볼 수 있다(localStorage stb-demo-now).
function nowMs() {
  if (!LIVE) { try { const v = Number(localStorage.getItem("stb-demo-now")); if (v) return v; } catch { /* 없음 */ } }
  return Date.now();
}
const CAM = '<svg class="cam" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/></svg>';
// 사진 가로÷세로(id 앞 8자리). 올리기는 끝난 32장 보관용이라 고정값이다. 없으면 3:4
const SHOT_RATIO = { "7bbd2068": 0.8, "1038578f": 0.562, "8d322fc6": 0.75, "4c7e8d75": 0.562, "9f141dfe": 0.75, "f6d3b749": 0.8, "f5f819f1": 0.563, "1b727b91": 0.75, "b414ac39": 1.001, "8a6340ac": 0.562, "456346e9": 0.75, "f2342f88": 0.75, "ed78eabd": 0.562, "0731ea31": 0.562, "de474a62": 0.562, "06a25daa": 0.694, "3cd881a9": 0.564, "9ee370d6": 0.714, "0e031bd2": 0.535, "6c10c777": 0.75, "334f5ee7": 1.333, "5cdd4e8f": 1.039, "e80acf81": 0.75, "2f537cdc": 0.75, "abc852b7": 0.91, "15cbb28a": 0.783, "6cd047ed": 0.75, "0431ed8b": 0.75, "6bf722c2": 0.75, "eaa7d7c9": 0.562, "886b0442": 0.75, "fa91f394": 0.562 };
const shotRatio = x => SHOT_RATIO[x.id.slice(0, 8)] || .75;
const byLink = id => (LV ? LV.by(id) : esc(nickOf(id))); // 누르면 그 사람 방으로
const shotBy = x => esc(nickOf(x.player_id));
const shotAlt = x => esc(x.title || `${nickOf(x.player_id)} 님의 사진`);
// 올해의 서트샷이 맨 앞, 나머지는 새 사진부터
const shotList = () => [...state.shots].sort((a, b) => (b.id === SHOT_BEST) - (a.id === SHOT_BEST) || (b.created_at || "").localeCompare(a.created_at || ""));
const ALBUM_WIDE = matchMedia("(min-width: 40rem)");
ALBUM_WIDE.addEventListener("change", () => { if (currentSection() === "shot" && !$("#dlg").open) viewShot(); });

function viewShot() {
  const app = $("#app"), list = shotList(), best = list[0] && list[0].id === SHOT_BEST ? list[0] : null;
  // 사진을 자르지 않고 원래 비율로, 지금 가장 짧은 줄에 이어 붙인다
  const cols = Array.from({ length: ALBUM_WIDE.matches ? 3 : 2 }, () => ({ h: 0, html: "" }));
  list.forEach(x => {
    if (x === best) return;
    const r = shotRatio(x), c = cols.reduce((m, k) => (k.h < m.h - .01 ? k : m));
    c.h += 1 / r + .03;
    c.html += `<button type="button" class="al-ph" data-shot="${esc(x.id)}" style="aspect-ratio:${r}" aria-label="${shotAlt(x)}">${photoTag(x.photo_url)}</button>`;
  });
  app.innerHTML = `
    <header class="al-head"><h1>사진첩</h1><span>${list.length}장</span>${shareBtn()}</header>
    ${best ? `<button type="button" class="al-cover" data-shot="${esc(best.id)}"><img src="${esc(best.photo_url)}" alt="${shotAlt(best)}"><span class="al-cap"><em>올해의 서트샷</em>${best.title ? `<b>${esc(best.title)}</b>` : ""}<span>${shotBy(best)}</span></span></button>` : ""}
    ${list.length ? `<div class="al-cols">${cols.map(c => `<div>${c.html}</div>`).join("")}</div>` : `<p class="empty">아직 사진이 없습니다.</p>`}`;
  app.querySelectorAll("[data-shot]").forEach(b => (b.onclick = () => openShot(b.dataset.shot)));
}

// 크게 보기: 옆으로 밀거나 화살표로 넘긴다
function openShot(id) {
  const dlg = $("#dlg"), list = shotList();
  let at = list.findIndex(x => x.id === id);
  if (at < 0) return;
  const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  dlg.className = "al-dlg";
  dlg.innerHTML = `
    <div class="al-view" tabindex="-1">${list.map(x => `
      <figure><img data-src="${esc(x.photo_url)}" alt="${shotAlt(x)}" decoding="async">
        <figcaption>${x.id === SHOT_BEST ? "<em>올해의 서트샷</em>" : ""}${x.title ? `<b>${esc(x.title)}</b>` : ""}<span>${byLink(x.player_id)}</span></figcaption></figure>`).join("")}</div>
    <p class="al-n" id="al-n" aria-live="polite"></p>
    <button type="button" class="close" id="sh-close" aria-label="닫기">${arrow("M6 6l12 12M18 6L6 18")}</button>
    <button type="button" class="al-go prev" id="al-prev" aria-label="이전 사진">${arrow("M15 5l-7 7 7 7")}</button>
    <button type="button" class="al-go next" id="al-next" aria-label="다음 사진">${arrow("M9 5l7 7-7 7")}</button>
    <button type="button" class="linkish al-del" id="sh-del" hidden></button>`;
  const v = dlg.querySelector(".al-view"), figs = [...v.children], del = $("#sh-del");
  let armed = false;
  const cm = LV && LV.shotBar(dlg); if (cm) dlg.classList.add("has-cm");
  const show = i => {
    at = i; armed = false;
    const x = list[i];
    if (cm) cm(x.id);
    [i, i + 1, i - 1].forEach(k => {
      const im = figs[k] && figs[k].querySelector("img[data-src]"); if (!im) return;
      im.style.backgroundImage = `url('${cssUrl(thumbOf(list[k].photo_url))}')`; // 큰 사진이 오는 동안 작은 사진
      im.onload = () => { im.style.backgroundImage = ""; };
      im.src = im.dataset.src; im.removeAttribute("data-src");
    });
    $("#al-n").textContent = `${i + 1} / ${list.length}`;
    $("#al-prev").disabled = i === 0; $("#al-next").disabled = i === list.length - 1;
    del.hidden = !state.adminToken; del.textContent = "운영진 권한으로 지우기";
    if (location.hash !== `#/shot/${x.id}`) history.replaceState(null, "", `#/shot/${x.id}`);
  };
  const go = i => { if (i >= 0 && i < list.length) v.scrollTo({ left: i * v.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  v.onscroll = () => { const i = Math.round(v.scrollLeft / v.clientWidth); if (i !== at && list[i]) show(i); };
  // 화면을 돌리면 폭이 바뀌므로 보던 사진 자리로 다시 맞춘다
  const ro = new ResizeObserver(() => { v.scrollLeft = at * v.clientWidth; });
  const keys = e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(at + (e.key === "ArrowLeft" ? -1 : 1)); } };
  dlg.addEventListener("keydown", keys);
  dlg.addEventListener("close", () => { ro.disconnect(); v.onscroll = null; dlg.removeEventListener("keydown", keys); if (dlg.classList.contains("al-dlg")) { dlg.innerHTML = ""; dlg.className = ""; } }, { once: true });
  $("#sh-close").onclick = () => dlg.close();
  $("#al-prev").onclick = () => go(at - 1);
  $("#al-next").onclick = () => go(at + 1);
  del.onclick = () => {
    if (!armed) { armed = true; del.textContent = "한 번 더 누르면 지워집니다"; return; }
    busy(del, async () => { await api.shotDelete(state.adminToken, list[at].id); await refresh(); dlg.close(); viewShot(); toast("사진을 지웠습니다"); });
  };
  if (!dlg.open) dlg.showModal();
  v.scrollLeft = at * v.clientWidth;
  show(at); ro.observe(v);
}

/* ---------- 홈 화면에 추가 안내 ---------- */
let a2hsPrompt = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); a2hsPrompt = e; });
const A2HS_STEPS = { // 그림(assets/guide-<기기>-v1.webp)과 같은 순서
  ios: ["아이폰 · 사파리", [["주소창 옆 ≡", "예전엔 아래 □↑"], ["공유", "메뉴 맨 위"], ["홈 화면에 추가", "안 보이면 목록을 아래로"], ["오른쪽 위 추가", "로고가 보이면 성공"]]],
  android: ["안드로이드 · 크롬", [["오른쪽 위 ⋮", "주소창 오른쪽 점 세 개"], ["홈 화면에 추가", "'앱 설치'로 보일 수도"], ["설치", "또는 '추가'"], ["홈 화면 확인", "로고 아이콘이 생겨요"]]],
  samsung: ["갤럭시 · 삼성 인터넷", [["아래 ≡ 메뉴", "오른쪽 아래 줄 세 개"], ["페이지 추가", "메뉴에서 골라요"], ["홈 화면", "추가할 곳"], ["추가", "로고가 보이면 성공"]]],
};
const A2HS_HIDE = "sb_a2hs_hide", A2HS_SEEN = "sb_a2hs_seen";
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
// 자동 안내: 홈 화면 앱으로 열었거나, 다시 보지 않기를 눌렀거나, 이번 방문에 이미 봤으면 안 띄움
function autoA2hs() {
  if (document.querySelector(".kakao-wait")) return; // 카카오 로그인 팝업 창
  try { if (isStandalone() || localStorage.getItem(A2HS_HIDE) || sessionStorage.getItem(A2HS_SEEN)) return; } catch { return; }
  if (document.querySelector("dialog[open]")) return setTimeout(autoA2hs, 4000);
  openA2hs();
}
function openA2hs() {
  if (document.querySelector("dialog.sb-pop[open]")) return;
  try { sessionStorage.setItem(A2HS_SEEN, "1"); } catch { /* 저장 불가 */ }
  const ua = navigator.userAgent;
  const kakao = /KAKAOTALK/i.test(ua), ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const samsung = /SamsungBrowser/i.test(ua), android = /Android/i.test(ua);
  const standalone = isStandalone();
  let dev = ios ? "ios" : samsung ? "samsung" : "android";
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const ARR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>';
  const tick = "SEOTBANG — 홈 화면에 추가하고 앱처럼 — ";
  const d = document.createElement("dialog");
  d.className = "oreum-pop sb-pop";
  d.setAttribute("aria-labelledby", "sb-t");
  const rows = k => A2HS_STEPS[k][1].map(([h, t], i) => `<li><b>0${i + 1}</b><em>${h}</em><small>${t}</small></li>`).join("");
  const cta = kakao ? `<a class="op-go" href="kakaotalk://web/openExternal?url=${encodeURIComponent(location.origin + location.pathname + "?app")}"><span>다른 브라우저로 열기</span>${ARR}</a>`
    : a2hsPrompt ? `<button type="button" class="op-go" id="a2hs-go"><span>바로 설치</span>${ARR}</button>` : "";
  d.innerHTML = `
    <div class="op-tick" aria-hidden="true"><span>${tick.repeat(5)}</span></div>
    <button type="button" class="op-x" aria-label="닫기">${X}</button>
    <div class="op-body">
      <h2 id="sb-t" class="op-eyebrow"><i></i>홈 화면에 추가</h2>
      <div class="sb-app"><img src="../assets/icon-180-v3.png" alt="" width="180" height="180"><span>서트방</span></div>
      <p class="op-lede">${standalone ? "이미 홈 화면 아이콘으로 열었어요. 이렇게 쓰시면 됩니다." : kakao ? "카카오톡 안에서는 추가가 안 돼요. 먼저 다른 브라우저로 열어 주세요." : "아이콘 한 번이면 빙고와 두근이 앱처럼 열려요."}</p>
      <div class="sb-seg" role="tablist">${Object.entries(A2HS_STEPS).map(([k, [n]]) => `<button type="button" role="tab" data-k="${k}" aria-selected="${k === dev}">${n.split(" · ")[0]}</button>`).join("")}</div>
      <div class="sb-stack">${Object.keys(A2HS_STEPS).map(k => `<div class="sb-rows" data-k="${k}"${k === dev ? "" : " inert"}><img class="sb-shot" src="../assets/guide-${k}-v1.webp" alt="" width="880" height="466"><ol class="sb-caps">${rows(k)}</ol></div>`).join("")}</div>
      ${cta}
    </div>
    <div class="op-foot"><button type="button" class="op-today">다시 보지 않기</button><button type="button" class="op-close">닫기</button></div>`;
  document.body.appendChild(d);
  const done = () => d.close();
  d.querySelector(".op-x").onclick = done;
  d.querySelector(".op-close").onclick = done;
  d.querySelector(".op-today").onclick = () => { try { localStorage.setItem(A2HS_HIDE, "1"); } catch { /* 저장 불가 */ } done(); };
  d.addEventListener("click", e => { if (e.target === d) done(); });
  d.addEventListener("close", () => d.remove());
  d.querySelectorAll(".sb-seg button").forEach(btn => (btn.onclick = () => {
    dev = btn.dataset.k;
    d.querySelectorAll(".sb-seg button").forEach(x => x.setAttribute("aria-selected", x === btn));
    d.querySelectorAll(".sb-rows").forEach(o => (o.inert = o.dataset.k !== dev));
  }));
  const go = d.querySelector("#a2hs-go");
  if (go) go.onclick = async () => { a2hsPrompt.prompt(); await a2hsPrompt.userChoice.catch(() => {}); a2hsPrompt = null; done(); };
  d.showModal();
  d.querySelector(".op-x").blur();
}
document.addEventListener("click", e => { if (e.target.closest("#a2hs-open")) openA2hs(); });
if (new URLSearchParams(location.search).has("app")) { // 공지 링크(?app): 안내를 맨 먼저. 주소에서 ?app 은 지워 새로고침 때 다시 안 뜨게
  history.replaceState(null, "", location.pathname + location.hash);
  setTimeout(openA2hs, 300);
} // 카톡 공지 링크 ?app 으로 바로 안내

/* ---------- 페이지 공유: 제목 카드 안 버튼. 지금 보는 페이지의 공유 주소(전용 섬네일)를 보낸다 ---------- */
// 해시 주소(#/race)는 카톡이 홈으로 읽어서, 페이지마다 미리보기용 폴더(race/index.html 등)를 두고 그 주소를 보낸다.
// GPX 목록은 course/ 를 쓴다(gpx/ 는 Cloudflare Worker가 만드는 검색용 목록).
// 그림·제목을 바꾸면 그 폴더의 og 태그도 같이 바꿀 것. 카톡이 그림을 기억하니 그림을 바꿀 때는 파일 이름(-v1)도 올릴 것.
const PAGES = {
  home: ["", "home", "서트방 SEOTBANG", "제주 서귀포 트레일러닝 오픈카톡방"],
  496: ["496/", "496", "서트방 1월 496", "1월 한 달, 하루 1km씩 더. 다 합쳐 496km."],
  bingo: ["bingo/", "bingo", "서트방 미션 빙고", "2월 1일 ~ 4월 30일. 달리고, 찍고, 줄 긋기."],
  shot: ["album/", "album", "서트방 사진첩", "서트방이 함께한 순간들"],
  race: ["race/", "race", "서트방 대회", "트레일·로드 대회 날짜와 신청 기간"],
  gpx: ["course/", "gpx", "서트방 GPX", "서트방 러너들의 코스 파일"],
  dugeun: ["dugeun/", "dugeun", "두근", "두 번째 주인을 만나는 근사한 물건들"],
};
const shareBtn = () => `<button type="button" class="share-btn" data-share aria-label="이 페이지 공유하기" title="이 페이지 공유하기">${SHARE}</button>`;
document.addEventListener("click", e => { if (e.target.closest("[data-share]")) openShare(); });
function openShare() {
  const pg = PAGES[currentSection()]; if (!pg) return;
  const [path, img, title, desc] = pg, url = `${location.origin}/${path}`, pic = `/assets/og/${img}-v1.png`, dlg = $("#dlg");
  kakao();
  dlg.innerHTML = `<div class="sheet share-sheet">
    <button type="button" class="close" id="sh-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <h2>공유하기</h2>
    <div class="share-pv"><img src="${pic}" alt="" width="1200" height="630"><p><b>${title}</b><span>${desc}</span></p></div>
    ${cfg.kakaoKey ? `<button type="button" class="btn kakao-login" id="sh-talk">${TALK}카카오톡으로 보내기</button>` : ""}
    <div class="share-row"><button type="button" class="btn ghost" id="sh-copy">링크 복사</button>${navigator.share ? `<button type="button" class="btn ghost" id="sh-more">다른 앱</button>` : ""}</div>
  </div>`;
  $("#sh-close").onclick = () => dlg.close();
  const talk = $("#sh-talk"), more = $("#sh-more");
  if (talk) talk.onclick = () => {
    const K = window.Kakao, link = { mobileWebUrl: url, webUrl: url };
    if (!K || !K.isInitialized || !K.isInitialized()) { kakao(); toast("카카오톡을 불러오는 중입니다. 다시 눌러 주십시오"); return; }
    try {
      K.Share.sendDefault({
        objectType: "feed",
        content: { title, description: desc, imageUrl: `${location.origin}${pic}`, imageWidth: 1200, imageHeight: 630, link },
        buttons: [{ title: "보러 가기", link }],
      });
    } catch { toast("카카오톡 공유가 열리지 않습니다. 링크 복사를 쓰면 됩니다"); }
  };
  $("#sh-copy").onclick = async () => {
    try { await navigator.clipboard.writeText(url); dlg.close(); toast("링크를 복사했습니다"); }
    catch { window.prompt("이 링크를 복사해 주십시오", url); }
  };
  if (more) more.onclick = async () => {
    try { await navigator.share({ title, url }); dlg.close(); } catch { /* 닫음 */ }
  };
  if (!dlg.open) dlg.showModal();
}

/* ---------- 두근 (장터) ---------- */
const CATS = ["운동화", "운동복", "가방·조끼", "장비·용품", "시계·전자기기", "보급·영양", "기타"];
const ITEM_STATUS = { open: "판매 중", reserved: "예약 중", done: "거래 완료" };
const won = n => (n === 0 ? "나눔" : n.toLocaleString("ko-KR") + "원");
const nickOf = id => (state.players.find(p => p.id === id) || {}).nickname || "?";
const queueOf = id => state.queue.filter(q => q.item_id === id).sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
const BEAT = '<svg class="beat" viewBox="1 0 42 45" aria-hidden="true"><path class="beat-leg" d="M26 26l7.500 6.500 1 9h5.500M21 26l-4.500 8-9 .500-1.500 5"/><g transform="rotate(8 24 18)"><path class="beat-heart" d="M24 29C13 21 8.500 16 8.500 11A7.800 7.800 0 0124 8.200a7.800 7.800 0 0115.500 2.800C39.500 16 35 21 24 29z"/></g></svg>'.replace(/\.500/g, ".5").replace(/\.800/g, ".8").replace(/\.200/g, ".2");
const PIN = '<svg class="pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>';
// 달리는 사람 픽토그램 (줄 앞쪽인 왼쪽을 보고 달림)
const RUNNER = '<svg class="runner" viewBox="0 0 32 36" aria-hidden="true"><g transform="translate(32 0) scale(-1 1)"><circle cx="20.500" cy="5.500" r="3.800"/><path d="M18 11.500L14 21M18 12l5.500 3 3-3.500M17 12.500l-5.500.500-2.500 4M14 21l6.500 3-1 8M14 21l-4.500 5.500H3.500"/></g></svg>'.replace(/\.500/g, ".5").replace(/\.800/g, ".8");
// 한 손을 든 사람 픽토그램 (경매)
const RAISER = '<svg class="runner" viewBox="0 0 32 36" aria-hidden="true"><circle cx="15" cy="6.500" r="3.800"/><path d="M15 13v10.500M15 14l5.500-2.500V3M15 14l-4.500 2.500V23M13 23.500V34M17 23.500V34"/></svg>'.replace(/\.500/g, ".5").replace(/\.800/g, ".8");
const MAX_PRICE = 1000000000; // 서버와 같은 상한
const TALK = '<svg class="ic-share" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4C6.800 4 3 7.200 3 11c0 2.400 1.500 4.500 3.900 5.700L6 20.500l4.300-2.700c.600.100 1.100.100 1.700.100 5.200 0 9-3.100 9-6.900S17.200 4 12 4z"/></svg>'.replace(/\.([0-9])00/g, ".$1");
const SHARE = '<svg class="ic-share" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v13"/><path d="m16 6-4-4-4 4"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/></svg>';
const needLogin = () => openLogin("서트방 회원만 쓸 수 있는 기능입니다. 카카오로 로그인해 주십시오.");
// 로그인 창: 상단 "로그인" 버튼이나 회원 기능을 누르면 뜬다. 카카오에서 돌아오면 보던 화면으로 온다.
function openLogin(why) {
  const dlg = $("#dlg");
  dlg.innerHTML = `
    <div class="sheet login-sheet">
      <button type="button" class="close" id="lg-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2>서트방 로그인</h2>
      ${why ? `<p class="small">${esc(why)}</p>` : ""}
      <section class="enter" id="login-box"></section>
    </div>`;
  $("#lg-close").onclick = () => dlg.close();
  enterBox($("#login-box"));
  if (!dlg.open) dlg.showModal();
}

function tokensHtml(q, max, auction) {
  return q.slice(0, max).map(x => `<i class="tok-s${state.me && x.player_id === state.me.id ? " me" : ""}">${auction ? RAISER : RUNNER}</i>`).join("") +
    (q.length > max ? `<i class="tok-more">+${q.length - max}</i>` : "");
}

function viewDugeun() {
  renderSubnav("dugeun");
  const app = $("#app"), order = { open: 0, reserved: 1, done: 2 };
  const all = state.items.filter(i => (i.status === "done") === !!state.dgDone).sort((a, b) => order[a.status] - order[b.status] || (a.created_at < b.created_at ? 1 : -1));
  const count = c => all.filter(i => i.category === c).length;
  const cat = state.cat;
  const list = cat ? all.filter(i => i.category === cat) : all;
  app.innerHTML = `
    <section class="dg-head bib bib-mini">${PINS}${shareBtn()}
      <div>
        <h1>${BEAT}두근</h1>
        <p class="lede">두 번째 주인을 만나는 근사한 물건들</p>
      </div>
      <button type="button" class="btn" id="dg-new">물건 올리기</button>
    </section>
    ${state.me ? `<p class="contact-line head-note" id="contact-line"></p>` : ""}
    <div class="chips" role="tablist" aria-label="카테고리">
      <button type="button" role="tab" data-cat="" aria-selected="${!cat}">전체 ${all.length}</button>
      ${CATS.map(c => `<button type="button" role="tab" data-cat="${esc(c)}" aria-selected="${cat === c}"${count(c) ? "" : ' class="zero"'}>${esc(c)} ${count(c)}</button>`).join("")}
    </div>
    ${list.length ? `<ul class="items">${list.map(i => { const q = queueOf(i.id); return `
      <li><button type="button" class="item is-${i.status}" data-item="${esc(i.id)}">
        <span class="item-photo">${photoTag(i.photo_url)}${i.status !== "open" ? `<span class="badge">${ITEM_STATUS[i.status]}</span>` : ""}${isAuction(i) ? `<span class="badge mode">경매</span>` : ""}</span>
        <span class="item-body">
          <span class="item-title">${esc(i.title)}</span>
          <span class="item-price">${isAuction(i) ? `<small>시작</small> ` : ""}${won(i.price)}</span>
          <span class="item-meta">${PIN}${esc(i.pickup)}</span>
          <span class="gpx-who">${esc(nickOf(i.player_id))}</span>
          ${!isAuction(i) && i.sale_rule ? `<span class="item-rule">${SALE_RULES[i.sale_rule][0]}</span>` : ""}
          ${endsText(i, true) ? `<span class="item-ends${isClosed(i) ? " closed" : ""}">${endsText(i, true)}</span>` : ""}
          <span class="item-queue">${q.length ? `${tokensHtml(q, 4, isAuction(i))}<span>${isAuction(i) ? `손든 사람 ${q.length}명` : `줄 ${q.length}명`}</span>${isAuction(i) && topOffer(q) > 0 ? `<span class="offer-top">최고 ${won(topOffer(q))}</span>` : ""}` : `<span>${isAuction(i) ? "아직 손 든 사람이 없습니다" : "아직 줄이 없습니다"}</span>`}</span>
        </span>
      </button></li>`; }).join("")}</ul>`
    : `<p class="empty">${state.dgDone ? `${cat ? `${esc(cat)}에는 ` : ""}아직 거래가 끝난 물건이 없습니다.` : cat ? `${esc(cat)}에는 아직 올라온 물건이 없습니다.` : "아직 올라온 물건이 없습니다. 첫 물건을 기다립니다."}</p>`}`;
  app.querySelectorAll("[data-cat]").forEach(b => (b.onclick = () => { state.cat = b.dataset.cat; redrawChips(viewDugeun); }));
  app.querySelectorAll("[data-item]").forEach(b => (b.onclick = () => openItem(b.dataset.item)));
  $("#dg-new").onclick = () => (state.me ? openItemForm() : needLogin());
  if (state.me) showContactLine();
}

const topOffer = q => q.reduce((m, x) => (x.offer != null && x.offer > m ? x.offer : m), -1);

async function showContactLine() {
  if (state.myContact === undefined) state.myContact = await api.myContact(state.me).catch(() => undefined);
  const el = $("#contact-line"); if (!el || state.myContact === undefined) return;
  el.innerHTML = state.myContact
    ? `내 연락처 ${esc(state.myContact)} <button type="button" class="linkish" id="contact-edit">바꾸기</button>`
    : `<button type="button" class="linkish" id="contact-edit">상대방에게 공유할 연락처 등록</button>`;
  $("#contact-edit").onclick = openContactForm;
}

function openContactForm() {
  const dlg = $("#dlg");
  dlg.innerHTML = `
    <form class="sheet" id="contact-form" novalidate>
      <button type="button" class="close" id="it-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2>내 연락처</h2>
      <label class="field">연락처<input name="contact" type="tel" inputmode="tel" maxlength="20" autocomplete="tel" placeholder="010-1234-5678" value="${esc(state.myContact || "")}"></label>
      <p class="small">두근에서 거래가 성사된 상대에게만 보입니다.</p>
      <button class="btn" id="contact-go">저장</button>
    </form>`;
  $("#it-close").onclick = () => dlg.close();
  $("#contact-form").onsubmit = e => {
    e.preventDefault(); const v = e.target.contact.value.trim();
    if (!okContact(v)) return toast(v ? "연락처를 다시 확인해 주십시오. 예: 010-1234-5678" : "연락처가 비어 있습니다", true);
    busy($("#contact-go"), async () => { await api.setContact(state.me, v); state.myContact = v; dlg.close(); showContactLine(); toast("연락처를 저장했습니다"); });
  };
  dlg.showModal();
}

// 줄 그림: 트랙 위에 선 순서대로 달리는 사람. 말풍선은 각자 적은 제시 가격.
// 올린 사람에게는 각 러너가 버튼이 되어, 눌러서 팔 사람을 고른다.
// 물건마다 파는 방식이 둘: 줄 세우기(먼저 선 순서, 달리는 사람) / 경매(부른 가격 순서, 손 든 사람)
const isAuction = item => item.mode === "auction";
// 줄 세우기에서 누구에게 팔지
const SALE_RULES = {
  order: ["줄 순서대로", "1번부터 차례로 연락해서 팝니다"],
  pick: ["판매자가 골라서", "줄 선 사람 중에서 판매자가 정합니다"],
  first: ["먼저 만나는 사람", "줄 선 사람 중 먼저 만나서 거래하는 사람에게 팝니다"],
};
// 경매 입찰 마감
const isClosed = item => item.mode === "auction" && !!item.ends_at && Date.now() >= new Date(item.ends_at).getTime();
const pad2 = n => String(n).padStart(2, "0");
function endsText(item, short) {
  if (!isAuction(item) || !item.ends_at) return "";
  if (isClosed(item)) return "입찰 마감";
  const d = new Date(item.ends_at), t = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  return short ? `${d.getMonth() + 1}/${d.getDate()} ${t} 마감` : `${d.getMonth() + 1}월 ${d.getDate()}일(${WEEK[d.getDay()]}) ${t}에 입찰 마감`;
}
// datetime-local 입력값 형식(로컬 시각)
const localInput = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
const lineOf = item => { const q = queueOf(item.id); return isAuction(item) ? [...q].sort((a, b) => (b.offer || 0) - (a.offer || 0)) : q; };

function laneHtml(item, q, picked) {
  const mine = !!state.me && item.player_id === state.me.id;
  const inLine = !!state.me && q.some(x => x.player_id === state.me.id);
  const canJoin = !mine && !inLine && item.status !== "done";
  const canPick = mine && item.status !== "done";
  const auction = isAuction(item), PIC = auction ? RAISER : RUNNER, top = topOffer(q);
  return `<div class="lane${auction ? " auction" : ""}" role="list" aria-label="${auction ? "손 든 사람, 높은 가격 순서" : "줄 선 순서"}">
    ${q.map((x, n) => {
      const me = state.me && x.player_id === state.me.id, buyer = item.buyer_id === x.player_id;
      const cls = `tok${me ? " me" : ""}${buyer ? " buyer" : ""}${picked === x.player_id ? " picked" : ""}`;
      // 말풍선이 옆 사람과 겹치면 높은 가격이 앞에 오도록(경매 줄은 높은 가격 순서)
      const zs = auction ? ` style="--z:${q.length - n}"` : "";
      const bubble = buyer ? `<span class="bubble sold">구매</span>`
        : auction && x.offer != null ? `<span class="bubble${x.offer === top ? " top" : ""}">${x.offer.toLocaleString("ko-KR")}</span>`
        : auction ? `<span class="bubble none" aria-hidden="true"></span>` : "";
      const inner = `<em>${n + 1}</em>${bubble}${PIC}<b>${me ? "나" : esc(nickOf(x.player_id))}</b>`;
      return canPick ? `<button type="button" class="${cls} pick-b"${zs} data-pick="${esc(x.player_id)}" aria-pressed="${picked === x.player_id}" role="listitem">${inner}</button>`
        : `<span class="${cls}"${zs} role="listitem">${inner}</span>`; }).join("")}
    ${canJoin ? `<button type="button" class="tok join" id="q-join" role="listitem"><em>${auction ? "+" : q.length + 1}</em>${auction ? `<span class="bubble none" aria-hidden="true"></span>` : ""}${PIC}<b>${auction ? "손들기" : "여기 서기"}</b></button>` : ""}
    ${!q.length && !canJoin ? `<span class="lane-empty">${auction ? "아직 손 든 사람이 없습니다" : "아직 줄 선 사람이 없습니다"}</span>` : ""}
  </div>`;
}

function openItem(id, picked) {
  const dlg = $("#dlg"), item = state.items.find(i => i.id === id);
  if (!item) return;
  const auction = isAuction(item);
  const q = lineOf(item), mine = !!state.me && item.player_id === state.me.id;
  const pos = state.me ? q.findIndex(x => x.player_id === state.me.id) : -1;
  const top = topOffer(q), closed = isClosed(item), open = item.status !== "done" && !closed;
  const doneLine = mine ? (item.buyer_id ? `${nickOf(item.buyer_id)} 님에게 판매 완료.` : "거래 완료로 바꾼 물건입니다.")
    : state.me && item.buyer_id === state.me.id ? "내가 사기로 한 물건입니다. 수령은 톡방에서 정하면 됩니다."
    : item.buyer_id ? `${nickOf(item.buyer_id)} 님에게 팔렸습니다.` : "거래가 끝난 물건입니다.";
  const line = item.status === "done" ? doneLine
    : closed ? (mine ? (q.length ? `입찰 마감. 최고가는 ${won(top)}. 팔 사람을 눌러서 고르면 됩니다.` : "입찰이 마감됐는데 손 든 사람이 없습니다.")
        : pos >= 0 ? `입찰 마감. 내 가격은 ${q.length}명 중 ${pos + 1}번째로 높습니다.` : q.length ? `입찰 마감. 최고가는 ${won(top)}.` : "입찰 마감.")
    : auction ? (mine ? (q.length ? `${q.length}명이 손들었습니다. 최고가는 ${won(top)}. 팔 사람을 눌러서 고르면 됩니다.` : "아직 손 든 사람이 없습니다.")
        : pos >= 0 ? `${q.length}명 중 내 가격은 ${pos + 1}번째로 높습니다.`
        : q.length ? `지금 ${q.length}명이 손들었고, 최고가는 ${won(top)}.` : "지금 부르면 첫 번째.")
    : (mine ? (q.length ? `${q.length}명이 줄 서 있습니다. 팔 사람을 눌러서 고르면 됩니다.` : "아직 줄 선 사람이 없습니다.")
        : pos >= 0 ? `줄 ${q.length}명 중 내 순서는 ${pos + 1}번.`
        : q.length ? `지금 ${q.length}명이 줄 서 있습니다.` : "지금 서면 1번.");
  dlg.innerHTML = `
    <div class="sheet dg-sheet">
      <button type="button" class="close" id="it-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      ${proofTag(item.photo_url, `${item.title} 사진`)}
      <p class="it-tags"><span class="tagc">${esc(item.category)}</span><span class="tagc mode-${auction ? "auction" : "queue"}">${auction ? "경매" : "줄 세우기"}</span><span class="tagc st-${item.status}">${ITEM_STATUS[item.status]}</span></p>
      <h2>${esc(item.title)}</h2>
      <p class="it-price">${auction ? `<small>시작 가격</small> ` : ""}${won(item.price)}</p>
      ${endsText(item) ? `<p class="it-ends${closed ? " closed" : ""}">${endsText(item)}</p>` : ""}
      ${item.description ? `<p class="it-desc">${esc(item.description)}</p>` : ""}
      <dl class="it-info">${auction ? "" : `<dt>누구에게</dt><dd>${item.sale_rule ? `${SALE_RULES[item.sale_rule][0]}<span class="dim"> · ${SALE_RULES[item.sale_rule][1]}</span>` : "판매자가 아직 정하지 않았습니다"}</dd>`}<dt>수령처</dt><dd>${esc(item.pickup)}</dd><dt>올린 사람</dt><dd>${byLink(item.player_id)}</dd></dl>
      ${mine && !auction && !item.sale_rule && item.status !== "done" ? `<p class="note warn">줄 선 사람 중 누구에게 팔지 정해 주십시오. 아래 "물건 고치기"에서 고르면 됩니다.</p>` : ""}
      <h3>${auction ? "경매" : "줄 서기"}</h3>
      ${laneHtml(item, q, picked)}
      <p class="note">${esc(line)}</p>
      ${state.me && item.status === "done" && item.buyer_id && (mine || item.buyer_id === state.me.id) ? `<p class="deal" id="deal-contact">연락처를 불러오는 중…</p>` : ""}
      ${!mine && open && auction ? `
        <label class="field">${pos >= 0 ? "내가 부른 가격" : "부를 가격"}<span class="price-in"><input id="q-offer" inputmode="numeric" maxlength="13" autocomplete="off" placeholder="${item.price.toLocaleString("ko-KR")} 이상" value="${pos >= 0 && q[pos].offer != null ? q[pos].offer.toLocaleString("ko-KR") : ""}"><span>원</span></span></label>
        <button type="button" class="btn" id="q-join2">${pos >= 0 ? "가격 바꾸기" : "손들기"}</button>` : ""}
      ${!mine && item.status !== "done" && !auction && pos < 0 ? `<button type="button" class="btn" id="q-join2">줄 서기</button>` : ""}
      ${pos >= 0 && open ? `<button type="button" class="btn ghost" id="q-leave">${auction ? "손 내리기" : "줄에서 나오기"}</button>` : ""}
      ${mine && item.status !== "done" && q.length ? `<button type="button" class="btn" id="it-sell"${picked ? "" : " disabled"}>${picked ? `${esc(nickOf(picked))} 님에게 판매 완료` : "팔 사람을 먼저 골라 주십시오"}</button>` : ""}
      ${mine ? `<div class="seg" role="group" aria-label="거래 상태">${Object.keys(ITEM_STATUS).map(s => `<button type="button" data-st="${s}" aria-pressed="${item.status === s}">${ITEM_STATUS[s]}</button>`).join("")}</div>` : ""}
      ${mine && item.status !== "done" ? `<button type="button" class="btn ghost" id="it-edit">물건 고치기</button>` : ""}
      ${cfg.kakaoKey ? `<button type="button" class="btn kakao" id="it-kakao">${TALK}카카오톡으로 보내기</button>` : ""}
      <button type="button" class="btn ghost" id="it-share">${SHARE}${cfg.kakaoKey ? "다른 곳에 공유하기" : "이 물건 공유하기"}</button>
      ${mine || state.adminToken ? `<button type="button" class="linkish" id="it-del">${mine ? "이 물건 지우기" : "운영진 권한으로 지우기"}</button>` : ""}
    </div>`;
  const again = async () => { await refresh(); if (location.hash.replace(/^#\/?/, "").startsWith("dugeun")) viewDugeun(); state.items.some(i => i.id === id) ? openItem(id) : dlg.close(); };
  $("#it-close").onclick = () => dlg.close();
  // 주소창을 이 물건의 링크로 바꿔 둔다(복사해도 같은 물건이 열림)
  if (location.hash !== `#/dugeun/${id}`) history.replaceState(null, "", `#/dugeun/${id}`);
  $("#it-share").onclick = () => shareItem(item);
  const edit = $("#it-edit", dlg);
  if (edit) edit.onclick = () => openItemForm(item);
  if (cfg.kakaoKey) { kakao(); $("#it-kakao").onclick = () => sendKakao(item); }
  const offerIn = $("#q-offer", dlg);
  if (offerIn) offerIn.oninput = () => { const d = offerIn.value.replace(/\D/g, "").slice(0, 10); offerIn.value = d ? Number(d).toLocaleString("ko-KR") : ""; };
  const join = btn => {
    if (!state.me) { dlg.close(); return needLogin(); }
    const d = offerIn ? offerIn.value.replace(/\D/g, "") : "";
    if (auction && !d) { if (offerIn) offerIn.focus(); return toast("가격을 적어야 손들 수 있습니다", true); }
    if (auction && Number(d) > MAX_PRICE) { offerIn.focus(); return toast("가격은 10억 원까지만 부를 수 있습니다", true); }
    if (auction && Number(d) < item.price) { offerIn.focus(); return toast(`시작 가격 ${won(item.price)} 이상으로 불러야 합니다`, true); }
    busy(btn, async () => { await api.queueJoin(state.me, id, auction ? Number(d) : null); await again(); toast(pos >= 0 ? "가격을 바꿨습니다" : auction ? "손들었습니다" : "줄을 섰습니다"); });
  };
  ["#q-join", "#q-join2"].forEach(s => { const b = $(s, dlg); if (b) b.onclick = () => join(b); });
  const leave = $("#q-leave", dlg);
  if (leave) leave.onclick = () => busy(leave, async () => { await api.queueLeave(state.me, id); await again(); toast(auction ? "손을 내렸습니다" : "줄에서 나왔습니다"); });
  dlg.querySelectorAll("[data-st]").forEach(b => (b.onclick = () => busy(b, async () => { await api.itemStatus(state.me, id, b.dataset.st); await again(); })));
  const deal = $("#deal-contact", dlg);
  if (deal) api.itemContact(state.me, id).then(c => {
    if (!deal.isConnected) return;
    deal.innerHTML = c && c.contact ? `${mine ? "구매자" : "판매자"} ${esc(c.nickname)} 님 연락처 <a href="tel:${esc(c.contact.replace(/[^0-9+]/g, ""))}">${esc(c.contact)}</a>`
      : c ? `${esc(c.nickname)} 님은 아직 연락처 등록 전입니다. 톡방에서 연락하면 됩니다.` : "";
  }).catch(() => { deal.textContent = "연락처를 불러오지 못했습니다."; });
  dlg.querySelectorAll("[data-pick]").forEach(b => (b.onclick = () => openItem(id, picked === b.dataset.pick ? null : b.dataset.pick)));
  const sell = $("#it-sell", dlg);
  if (sell && picked) sell.onclick = () => busy(sell, async () => { await api.itemSell(state.me, id, picked); await again(); toast(`${nickOf(picked)} 님에게 판매 완료`); });
  const del = $("#it-del", dlg);
  if (del) del.onclick = () => {
    if (del.dataset.sure !== "1") { del.dataset.sure = "1"; del.textContent = "한 번 더 누르면 지워집니다. 되돌릴 수 없습니다."; return; }
    busy(del, async () => { await api.itemDelete(mine ? state.me.token : state.adminToken, id); await again(); toast("물건을 지웠습니다"); });
  };
  if (!dlg.open) dlg.showModal();
}

// 공유: 휴대폰은 공유 창(가능하면 물건 사진을 같이 보냄), 그 밖에는 링크 복사
// 카카오톡 공유: config.js에 kakaoKey가 있을 때만 SDK를 불러온다.
const KAKAO_SDK = "https://t1.kakaocdn.net/kakao_js_sdk/2.8.1/kakao.min.js";
const KAKAO_SRI = "sha384-OL+ylM/iuPLtW5U3XcvLSGhE8JzReKDank5InqlHGWPhb4140/yrBw0bg0y7+C9J";
let kakaoLoad = null;
function kakao() {
  if (!cfg.kakaoKey) return Promise.resolve(null);
  if (!kakaoLoad) kakaoLoad = new Promise(res => {
    const s = document.createElement("script");
    s.src = KAKAO_SDK; s.integrity = KAKAO_SRI; s.crossOrigin = "anonymous";
    s.onload = () => { try { if (!window.Kakao.isInitialized()) window.Kakao.init(cfg.kakaoKey); res(window.Kakao); } catch { res(null); } };
    s.onerror = () => { kakaoLoad = null; res(null); };
    document.head.appendChild(s);
  });
  return kakaoLoad;
}
const itemUrl = item => `${location.origin}${location.pathname.replace(/[^/]*$/, "")}dugeun/?i=${item.id}`;

function sendKakao(item) {
  const K = window.Kakao;
  if (!K || !K.isInitialized || !K.isInitialized()) { kakao(); toast("카카오톡을 불러오는 중입니다. 다시 눌러 주십시오"); return; }
  const url = itemUrl(item);
  try {
    K.Share.sendDefault({
      objectType: "feed",
      content: {
        title: `[두근] ${item.title}`,
        description: `${isAuction(item) ? "경매 시작 " : ""}${won(item.price)}\n수령처 ${item.pickup}`,
        imageUrl: item.photo_url,
        link: { mobileWebUrl: url, webUrl: url },
      },
      buttons: [{ title: "보러 가기", link: { mobileWebUrl: url, webUrl: url } }],
    });
  } catch { toast("카카오톡 공유가 열리지 않습니다. 링크 공유를 쓰면 됩니다"); }
}

async function shareItem(item) {
  // 두근 전용 미리보기(썸네일)가 붙는 주소. 열면 이 물건 화면으로 넘어간다.
  const url = itemUrl(item);
  const text = `[두근] ${item.title}, ${isAuction(item) ? "경매 시작 " : ""}${won(item.price)}`;
  if (navigator.share) {
    let files;
    try {
      const blob = await (await fetch(item.photo_url)).blob();
      const f = new File([blob], "dugeun.jpg", { type: "image/jpeg" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) files = [f];
    } catch { /* 사진 없이 링크만 공유 */ }
    try { await navigator.share(files ? { title: item.title, text: `${text}\n${url}`, files } : { title: item.title, text, url }); return; }
    catch (e) { if (e && e.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); toast("링크를 복사했습니다. 톡방에 붙여 넣으면 됩니다"); }
  catch { window.prompt("이 링크를 복사해 주십시오", url); }
}

// 물건 올리기 / 고치기(item을 넘기면 고치기: 사진과 파는 방식은 그대로)
function openItemForm(item) {
  const dlg = $("#dlg"), ed = !!item, auc = ed && isAuction(item);
  const bids = ed && state.queue.some(q => q.item_id === item.id);
  const lockPrice = auc && bids, closed = ed && isClosed(item);
  const rules = Object.entries(SALE_RULES).map(([k, [t, d]]) => `<label class="mode-opt"><input type="radio" name="rule" value="${k}"${ed && item.sale_rule === k ? " checked" : ""}><span><b>${t}</b>${d}</span></label>`).join("");
  dlg.innerHTML = `
    <form class="sheet dg-sheet" id="it-form" novalidate>
      <button type="button" class="close" id="it-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2>${ed ? "물건 고치기" : "물건 올리기"}</h2>
      ${ed ? `${proofTag(item.photo_url, `${item.title} 사진`)}` : `<label class="pick"><input type="file" accept="image/*" id="it-file"><span>사진 고르기</span></label>
      <img class="proof" id="it-prev" alt="고른 사진 미리보기" hidden>`}
      <label class="field">물건 이름<input name="title" maxlength="40" placeholder="예: 러닝화 270mm, 요가 매트" autocomplete="off"></label>
      <label class="field">카테고리<select name="category"><option value="">고르기</option>${CATS.map(c => `<option>${esc(c)}</option>`).join("")}</select></label>
      ${ed ? `<p class="field-fixed"><b>파는 방식</b> ${auc ? "경매" : "줄 세우기"}<span class="small">파는 방식과 사진은 바꿀 수 없습니다.</span></p>` : `<fieldset class="modes">
        <legend>파는 방식</legend>
        <label class="mode-opt"><input type="radio" name="mode" value="queue" checked><span><b>줄 세우기</b>정한 가격에, 줄 선 사람 중에서</span></label>
        <label class="mode-opt"><input type="radio" name="mode" value="auction"><span><b>경매</b>시작 가격부터, 손들고 가격을 부르게</span></label>
      </fieldset>`}
      <fieldset class="modes" id="rule-wrap"${auc ? " hidden" : ""}>
        <legend>줄 선 사람 중 누구에게 팔까요</legend>
        ${rules}
      </fieldset>
      <label class="field"><span id="price-label">${auc ? "시작 가격" : "가격"}</span><span class="price-in"><input name="price" inputmode="numeric" maxlength="13" placeholder="0" autocomplete="off"${lockPrice ? " disabled" : ""}><span>원</span></span>${lockPrice ? `<span class="small">손 든 사람이 있어서 시작 가격은 바꿀 수 없습니다.</span>` : ""}</label>
      <label class="check" id="free-wrap"${auc ? " hidden" : ""}><input type="checkbox" name="free"> 나눔으로 올리기</label>
      <label class="field" id="ends-wrap"${auc && !closed ? "" : " hidden"}>입찰 마감<input type="datetime-local" name="ends" step="600"><span class="small">이 시각이 지나면 손들 수 없습니다. 팔 사람은 마감 뒤에 고르면 됩니다.</span></label>
      <label class="field">수령처<input name="pickup" maxlength="60" placeholder="예: 주말 운동 모임, 월드컵경기장" autocomplete="off"></label>
      <label class="field">설명<textarea name="description" maxlength="500" rows="4" placeholder="상태, 사이즈, 산 시기 같은 것"></textarea></label>
      <button class="btn" id="it-go">${ed ? "고치기" : "올리기"}</button>
      ${ed ? `<button type="button" class="btn ghost" id="it-back">고치지 않고 돌아가기</button>` : ""}
    </form>`;
  const f = $("#it-form"), file = $("#it-file"), prev = $("#it-prev");
  const mode = () => ed ? item.mode : f.mode.value;
  let blob = null;
  $("#it-close").onclick = () => dlg.close();
  if (ed) {
    f.title.value = item.title; f.category.value = item.category; f.pickup.value = item.pickup; f.description.value = item.description || "";
    if (!auc && item.price === 0) { f.free.checked = true; f.price.disabled = true; }
    else f.price.value = item.price.toLocaleString("ko-KR");
    if (auc && item.ends_at) { f.ends.value = localInput(new Date(item.ends_at)); f.ends.min = localInput(new Date()); }
    $("#it-back").onclick = () => openItem(item.id);
  } else {
    file.onchange = async () => {
      if (!file.files[0]) return;
      try { blob = await shrink(file.files[0]); } catch (e) { return toast(e.message, true); }
      prev.src = URL.createObjectURL(blob); prev.hidden = false; file.nextElementSibling.textContent = "다른 사진 고르기";
    };
    f.querySelectorAll("input[name=mode]").forEach(r => (r.onchange = () => {
      const a = f.mode.value === "auction";
      $("#price-label").textContent = a ? "시작 가격" : "가격"; $("#free-wrap").hidden = a; $("#ends-wrap").hidden = !a; $("#rule-wrap").hidden = a;
      if (a && !f.ends.value) { const d = new Date(Date.now() + 3 * 86400000); d.setHours(21, 0, 0, 0); f.ends.value = localInput(d); }
      f.ends.min = localInput(new Date());
      if (a && f.free.checked) { f.free.checked = false; f.price.disabled = false; }
    }));
  }
  f.price.oninput = () => { const d = f.price.value.replace(/\D/g, "").slice(0, 10); f.price.value = d ? Number(d).toLocaleString("ko-KR") : ""; };
  f.free.onchange = () => { f.price.disabled = f.free.checked; if (f.free.checked) f.price.value = ""; };
  f.onsubmit = e => {
    e.preventDefault();
    const title = f.title.value.trim(), category = f.category.value, pickup = f.pickup.value.trim();
    const a = mode() === "auction", rule = a ? null : (f.querySelector("input[name=rule]:checked") || {}).value;
    const digits = lockPrice ? String(item.price) : f.price.value.replace(/\D/g, "");
    if (!ed && !blob) return toast("물건 사진을 먼저 골라 주십시오", true);
    if (!title) return toast("물건 이름이 비어 있습니다", true);
    if (!category) return toast("카테고리를 골라야 합니다", true);
    if (!a && !rule) { $("#rule-wrap").scrollIntoView({ block: "center" }); return toast("줄 선 사람 중 누구에게 팔지 골라야 합니다", true); }
    if (!f.free.checked && !digits) return toast(a ? "시작 가격을 적어야 합니다" : "가격을 적거나 나눔을 골라야 합니다", true);
    if (Number(digits) > MAX_PRICE) return toast("가격은 10억 원까지만 적을 수 있습니다", true);
    if (!pickup) return toast("수령처가 비어 있습니다", true);
    let ends_at = null;
    if (a && closed) ends_at = item.ends_at;
    else if (a) {
      const t = f.ends.value ? new Date(f.ends.value).getTime() : NaN;
      const same = ed && item.ends_at && Math.abs(t - new Date(item.ends_at).getTime()) < 60000;
      if (!t) { f.ends.focus(); return toast("입찰 마감 시각을 정해야 합니다", true); }
      if (!same && t <= Date.now() + 10 * 60000) { f.ends.focus(); return toast("입찰 마감은 지금부터 10분 뒤 이후여야 합니다", true); }
      if (t > Date.now() + 30 * 86400000) { f.ends.focus(); return toast("입찰 마감은 30일 안이어야 합니다", true); }
      ends_at = same ? item.ends_at : new Date(t).toISOString();
    }
    const d = { title, category, pickup, ends_at, sale_rule: rule, price: f.free.checked ? 0 : Number(digits), description: f.description.value.trim() };
    busy($("#it-go"), async () => {
      if (ed) {
        await api.itemEdit(state.me, item.id, d);
        await refresh(); if (location.hash.replace(/^#\/?/, "").startsWith("dugeun")) viewDugeun(); openItem(item.id); toast("물건을 고쳤습니다");
      } else {
        await api.itemPost(state.me, { ...d, mode: f.mode.value }, blob);
        await refresh(); dlg.close(); state.cat = ""; state.dgDone = false; history.replaceState(null, "", "#/dugeun"); viewDugeun(); toast("물건을 올렸습니다");
      }
    });
  };
  if (!dlg.open) dlg.showModal();
}

/* ---------- GPX: 서트방 회원이 올리고 누구나 보고 받는 코스 파일 ---------- */
// 아이콘: Lucide "route" (ISC)
const TAB_GPX = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.500" cy="18.500" r="2"/><path d="M7.500 18.500H15a3 3 0 0 0 0-6H9.500a3 3 0 0 1-.6-5.940"/><path d="M17 3.500a3 3 0 0 1 3 3c0 2.200-3 4.500-3 4.500s-3-2.300-3-4.500a3 3 0 0 1 3-3z"/></svg>';
const SURFACES = ["로드", "트레일", "임도"];
const GPX_SOURCES = { self: "직접 뛴 기록", race: "대회 공식 코스", custom: "직접 작성" };
// 거리 구간은 DirtyDirtyTrail과 같다. 경계에 1km 여유(10.8K는 10K 이하).
const DIST = [["", "전체"], ["10", "10K 이하"], ["30", "10-30K"], ["50", "30-50K"], ["99", "50K+"]];
const inDist = (km, k) => !k ? true : k === "10" ? km <= 11 : k === "30" ? km > 11 && km <= 31 : k === "50" ? km > 31 && km <= 51 : km > 51;
const kmText = km => `${Number(km).toFixed(Number(km) >= 100 ? 0 : 1)}km`;
const gainText = m => `${Number(m).toLocaleString("ko-KR")}m`;
const gpxSource = g => (g.source === "custom" ? g.source_note : GPX_SOURCES[g.source]) || "";
// 원본 GPX를 그대로 올린다(점 줄이지 않음). 저장소 한도와 같게 20MB.
const GPX_MAX = 20 * 1024 * 1024;
const openGpxs = () => (state.gpx || []).filter(g => g.status === "open");
const gpxUrl = g => `${location.origin}/gpx/?i=${g.id}`;
const gpxDownload = g => (LIVE ? `${g.gpx_url}?download=${encodeURIComponent(g.title.replace(/[\\/:*?"<>|]/g, " ").trim() || "seotbang")}.gpx` : g.gpx_url);

// GPX 읽기: trkpt(없으면 rtept)의 위도·경도·고도
function parseGpx(text) {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  if (doc.getElementsByTagName("parsererror").length) throw new Error("GPX 파일을 읽지 못했습니다");
  let nodes = [...doc.getElementsByTagNameNS("*", "trkpt")];
  if (nodes.length < 2) nodes = [...doc.getElementsByTagNameNS("*", "rtept")];
  const pts = [];
  for (const n of nodes) {
    const lat = parseFloat(n.getAttribute("lat")), lon = parseFloat(n.getAttribute("lon"));
    if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) continue;
    const e = n.getElementsByTagNameNS("*", "ele")[0], ele = e ? parseFloat(e.textContent) : NaN;
    pts.push([lat, lon, isFinite(ele) ? ele : null]);
  }
  if (pts.length < 2) throw new Error("GPX에서 경로를 찾지 못했습니다. 경로(트랙)가 들어 있는 파일인지 확인해 주십시오");
  const owner = doc.getElementsByTagNameNS("*", "trk")[0] || doc.getElementsByTagNameNS("*", "rte")[0] || doc.getElementsByTagNameNS("*", "metadata")[0];
  const nameEl = owner && [...owner.children].find(c => c.localName === "name");
  return { pts, name: nameEl ? nameEl.textContent.trim().slice(0, 40) : "" };
}
const toRad = d => d * Math.PI / 180;
function hav(a, b) {
  const s = Math.sin(toRad(b[0] - a[0]) / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(toRad(b[1] - a[1]) / 2) ** 2;
  return 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(s)));
}
// 거리와 누적고도. 고도는 앞뒤 2점씩 평균으로 고르게 한 뒤 3m 넘게 오를 때만 더한다(제가 정한 값).
function gpxStats(pts) {
  let d = 0;
  for (let i = 1; i < pts.length; i++) d += hav(pts[i - 1], pts[i]);
  const raw = pts.map(p => p[2]), hasEle = raw.filter(x => x != null).length > pts.length / 2;
  let gain = 0;
  if (hasEle) {
    let last = raw.find(x => x != null);
    const e = raw.map(x => (x == null ? last : (last = x)));
    const sm = e.map((_, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - 2); j <= Math.min(e.length - 1, i + 2); j++) { s += e[j]; n++; } return s / n; });
    let base = sm[0];
    for (const x of sm) { if (x > base + 3) { gain += x - base; base = x; } else if (x < base) base = x; }
  }
  return { km: d / 1000, gain: Math.round(gain), hasEle };
}
// 같은 길을 여러 번 돈 기록(트랙·짧은 루프 반복)은 처음 지나간 길만 남긴다.
// 80점짜리 목록 그림이 겹친 바퀴 사이를 가로질러 뾰족하게 그려지는 것을 막는다.
// 같은 고리를 여러 바퀴 도는 코스면 첫 바퀴만 (썸네일용)
function firstLap(pts) {
  if (pts.length < 8) return null;
  const c = Math.cos(toRad(pts[0][0])), m = p => [p[1] * c * 111320, p[0] * 110540], xy = pts.map(m);
  const box = q => { let a = Infinity, b = -Infinity, x = Infinity, y = -Infinity; for (const [u, v] of q) { if (u < a) a = u; if (u > b) b = u; if (v < x) x = v; if (v > y) y = v; } return [b - a, y - x]; };
  const [W, H] = box(xy), diag = Math.hypot(W, H);
  if (!diag) return null;
  const d0 = q => Math.hypot(q[0] - xy[0][0], q[1] - xy[0][1]);
  let far = false, near = -1;
  for (let i = 1; i < xy.length; i++) {
    const d = d0(xy[i]);
    if (!far) { if (d > diag * 0.35) far = true; continue; }
    if (near < 0) { if (d < diag * 0.25) near = i; continue; }
    if (d <= d0(xy[near])) { near = i; continue; }
    if (near > xy.length * 0.8) return null;
    // 나머지 길이 거의 다 첫 바퀴 근처에 있어야 바퀴 코스로 본다
    const lap = xy.slice(0, near + 1), [w, h] = box(lap), pad = Math.hypot(w, h) * 0.3;
    let a = Infinity, b = -Infinity, x = Infinity, y = -Infinity;
    for (const [u, v] of lap) { if (u < a) a = u; if (u > b) b = u; if (v < x) x = v; if (v > y) y = v; }
    let inside = 0; for (const [u, v] of xy) if (u >= a - pad && u <= b + pad && v >= x - pad && v <= y + pad) inside++;
    if (inside < xy.length * 0.9) return null;
    // 꽃잎처럼 출발점 근처를 지나 다른 길로 나가는 코스는 바퀴가 아니다: 나머지 길이 첫 바퀴 길을 실제로 따라가야 한다
    const tol = Math.max(120, Math.hypot(w, h) * 0.04), grid = new Set(), key = (u, v) => Math.floor(u / tol) + ":" + Math.floor(v / tol);
    for (const [u, v] of lap) grid.add(key(u, v));
    const close = (u, v) => { const i = Math.floor(u / tol), j = Math.floor(v / tol); for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) if (grid.has((i + di) + ":" + (j + dj))) return true; return false; };
    let on = 0; for (let k = near + 1; k < xy.length; k++) if (close(xy[k][0], xy[k][1])) on++;
    return on >= (xy.length - near - 1) * 0.9 ? pts.slice(0, near + 1) : null;
  }
  return null;
}
function firstPass(pts) {
  if (pts.length < 3) return pts;
  const lap = firstLap(pts); if (lap) return lap;
  const c = Math.cos(toRad(pts[0][0]));
  let a = Infinity, b = -Infinity, x = Infinity, y = -Infinity;
  for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > b) b = p[0]; if (p[1] < x) x = p[1]; if (p[1] > y) y = p[1]; }
  const cell = Math.max((y - x) * c, b - a) / 150 || 1e-9, seen = new Set(), out = [];
  for (const p of pts) {
    const key = Math.floor(p[0] / cell) + ":" + Math.floor(p[1] * c / cell);
    if (!seen.has(key)) { seen.add(key); out.push(p); }
  }
  return out.length >= 2 ? out : pts;
}
// 점 줄이기(Douglas-Peucker): 모양을 지키면서 max 개 이하로
function simplify(pts, max) {
  if (pts.length <= max) return pts.slice();
  const c = Math.cos(toRad(pts[0][0])), xy = pts.map(p => [p[1] * c * 111320, p[0] * 110540]);
  const keepFor = eps => {
    const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
    const st = [[0, pts.length - 1]], e2 = eps * eps;
    while (st.length) {
      const [a, b] = st.pop(), [ax, ay] = xy[a], [bx, by] = xy[b], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
      let md = 0, mi = -1;
      for (let i = a + 1; i < b; i++) {
        const [px, py] = xy[i];
        let t = L ? ((px - ax) * dx + (py - ay) * dy) / L : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + t * dx - px, ey = ay + t * dy - py, dd = ex * ex + ey * ey;
        if (dd > md) { md = dd; mi = i; }
      }
      if (mi >= 0 && md > e2) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
    }
    return keep;
  };
  let lo = 0.1, hi = 20000, best = null;
  for (let k = 0; k < 24; k++) {
    const mid = (lo + hi) / 2, keep = keepFor(mid);
    let n = 0; for (const v of keep) n += v;
    if (n <= max) { best = keep; hi = mid; } else lo = mid;
  }
  let out = best ? pts.filter((_, i) => best[i]) : pts;
  if (out.length > max) { const step = (out.length - 1) / (max - 1); out = Array.from({ length: max }, (_, i) => out[Math.round(i * step)]); }
  return out;
}
const roundPt = (p, ele) => (ele && p[2] != null ? [+p[0].toFixed(5), +p[1].toFixed(5), Math.round(p[2])] : [+p[0].toFixed(5), +p[1].toFixed(5)]);

// 목록 카드용 코스 모양(지도 없이 선만)
function shapeSvg(pts, cls = "gpx-shape") {
  if (!pts || pts.length < 2) return "";
  const c = Math.cos(toRad(pts.reduce((s, p) => s + p[0], 0) / pts.length));
  const xy = pts.map(p => [p[1] * c, -p[0]]);
  const xs = xy.map(p => p[0]), ys = xy.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 || 1e-9, h = Math.max(...ys) - y0 || 1e-9;
  const s = 84 / Math.max(w, h), ox = (100 - w * s) / 2, oy = (100 - h * s) / 2;
  const P = xy.map(([x, y]) => [+(ox + (x - x0) * s).toFixed(1), +(oy + (y - y0) * s).toFixed(1)]);
  const [sx, sy] = P[0], [ex, ey] = P[P.length - 1];
  // 출발점과 도착점이 가까우면(원점 회귀 코스) 두 점이 비껴 겹쳐 선에서 어긋나 보이므로, 선 끝을 출발점에 잇고 점 하나로 합친다
  const loop = Math.hypot(ex - sx, ey - sy) < 9;
  if (loop) P.push(P[0]);
  const dots = loop
    ? `<circle class="gs-loop" cx="${sx}" cy="${sy}" r="3.4"/>`
    : `<circle class="gs-end" cx="${ex}" cy="${ey}" r="3.2"/><circle class="gs-start" cx="${sx}" cy="${sy}" r="3.2"/>`;
  return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="M${P.map(p => p.join(" ")).join("L")}"/>${dots}</svg>`;
}

// 고도 그래프
function elevSvg(track, km) {
  if (!track || track.filter(p => p.length > 2).length < track.length / 2) return "";
  const dist = [0];
  for (let i = 1; i < track.length; i++) dist.push(dist[i - 1] + hav(track[i - 1], track[i]));
  const total = dist[dist.length - 1] || 1, k = Number(km) / (total / 1000);
  let last = (track.find(p => p.length > 2) || [0, 0, 0])[2];
  const e = track.map(p => (p.length > 2 ? (last = p[2]) : last));
  const lo = Math.min(...e), hi = Math.max(...e), span = Math.max(hi - lo, 20);
  const W = 320, H = 90, T = 8, B = 16;
  const P = e.map((v, i) => [+(dist[i] / total * W).toFixed(1), +(T + (1 - (v - lo) / span) * (H - T - B)).toFixed(1)]);
  const line = `M${P.map(p => p.join(" ")).join("L")}`;
  return `<svg class="gpx-elev-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="고도 그래프. 가장 낮은 곳 ${Math.round(lo)}m, 가장 높은 곳 ${Math.round(hi)}m">
    <path class="ge-area" d="${line}L${W} ${H - B}L0 ${H - B}Z"/><path class="ge-line" d="${line}"/></svg>
    <p class="gpx-elev-axis"><span>0</span><span>최저 ${Math.round(lo)}m · 최고 ${Math.round(hi)}m</span><span>${kmText(total / 1000 * k)}</span></p>`;
}

// 카톡 미리보기·공유 카드 그림 (800×400)
async function gpxThumb(pts, d) {
  try { await Promise.all([document.fonts.load('40px "Black Han Sans"', d.title), document.fonts.load('700 24px "Pretendard Variable"', "가")]); } catch { /* 기본 글꼴 */ }
  const W = 800, H = 400, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  g.fillStyle = "#14573f"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#0d3f2d"; g.fillRect(430, 24, 346, 352);
  const c = Math.cos(toRad(pts[0][0])), xy = pts.map(p => [p[1] * c, -p[0]]);
  const xs = xy.map(p => p[0]), ys = xy.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  const w = Math.max(...xs) - x0 || 1e-9, h = Math.max(...ys) - y0 || 1e-9, s = 290 / Math.max(w, h);
  const ox = 430 + (346 - w * s) / 2, oy = 24 + (352 - h * s) / 2, P = xy.map(([x, y]) => [ox + (x - x0) * s, oy + (y - y0) * s]);
  g.lineJoin = g.lineCap = "round"; g.strokeStyle = "#fdb12a"; g.lineWidth = 7;
  g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  g.fillStyle = "#fff3dc"; g.beginPath(); g.arc(P[0][0], P[0][1], 9, 0, 7); g.fill();
  g.fillStyle = "#fff3dc"; g.font = '700 22px "Pretendard Variable", sans-serif'; g.fillText("SEOTBANG GPX", 40, 62);
  g.font = '44px "Black Han Sans", "Pretendard Variable", sans-serif';
  const words = [...d.title], lines = [""];
  for (const ch of words) { const t = lines[lines.length - 1] + ch; if (g.measureText(t).width > 360 && lines.length < 3) lines.push(ch); else lines[lines.length - 1] = t; }
  lines.slice(0, 3).forEach((l, i) => g.fillText(l, 40, 130 + i * 52));
  g.fillStyle = "#fdb12a"; g.font = '700 34px "Pretendard Variable", sans-serif';
  g.fillText(`${kmText(d.distance)} · ↑${gainText(d.gain)}`, 40, 310);
  g.fillStyle = "#fff3dc"; g.font = '600 22px "Pretendard Variable", sans-serif';
  g.fillText(`${d.area} · ${d.surfaces.join("·")}`.slice(0, 26), 40, 350);
  return new Promise(res => cv.toBlob(res, "image/png"));
}

const GPX_SORTS = [["new", "최신순"], ["name", "이름순"], ["dist", "거리순"]];
const GPX_SORT_FN = {
  new: (a, b) => (a.created_at < b.created_at ? 1 : -1),
  name: (a, b) => a.title.localeCompare(b.title, "ko"),
  dist: (a, b) => Number(a.distance_km) - Number(b.distance_km),
};
// 지도와 목록이 같은 색을 쓴다(목록 순서대로)
const GPX_COLORS = ["#e64100", "#fdb12a", "#2f80ed", "#9b51e0", "#d81b60", "#00a383", "#8d5a2b", "#5c6bc0", "#43a047", "#ff7aa8"];
function viewGpx() {
  const app = $("#app"), k = state.gpxDist || "", so = GPX_SORT_FN[state.gpxSort] ? state.gpxSort : "new";
  const all = openGpxs();
  const list = all.filter(g => inDist(Number(g.distance_km), k)).sort(GPX_SORT_FN[so]);
  const count = v => all.filter(g => inDist(Number(g.distance_km), v)).length;
  const color = i => GPX_COLORS[i % GPX_COLORS.length];
  app.innerHTML = `
    <section class="dg-head bib bib-mini">${PINS}${shareBtn()}
      <div>
        <h1>${TAB_GPX}GPX</h1>
        <p class="lede">서트방 러너들의 코스 파일</p>
      </div>
      <button type="button" class="btn" id="gpx-new">GPX 올리기</button>
    </section>
    <div class="chips gpx-dist" role="tablist" aria-label="거리">
      ${DIST.map(([v, t]) => `<button type="button" role="tab" data-dist="${v}" aria-selected="${k === v}"${count(v) ? "" : ' class="zero"'}><span>${t}</span><b>${count(v)}</b></button>`).join("")}
    </div>
    <div class="place-bar">
      <span class="place-toggles"><button type="button" class="place-toggle" id="place-toggle" aria-pressed="${state.showPlaces}">${SHOP}서트방 주민 가게 <b>${(state.places || []).length}</b></button>
      <button type="button" class="place-toggle course-toggle" id="course-toggle" aria-pressed="${state.showCourses}">${TAB_GPX}코스 선</button></span>
    </div>
    ${list.length || (state.places || []).length ? `<div class="gpx-overview" id="gpx-overview"><span class="gpx-map-msg">지도를 불러오는 중…</span></div><div id="walk-bar"></div>` : ""}
    ${list.length ? `
    <div class="gpx-tools"><span class="gpx-count">코스 ${list.length}개</span>
      <div class="seg" role="group" aria-label="정렬">${GPX_SORTS.map(([v, t]) => `<button type="button" data-sort="${v}" aria-pressed="${so === v}">${t}</button>`).join("")}</div>
    </div>
    <ul class="gpx-list">${list.map((g, i) => `
      <li><button type="button" class="gpx-card" data-gpx="${esc(g.id)}" style="--c:${color(i)}">
        <span class="gpx-art">${shapeSvg(g.shape)}</span>
        <span class="gpx-body">
          <span class="item-title"><i class="gpx-swatch" aria-hidden="true"></i>${esc(g.title)}</span>
          <span class="gpx-stat"><b>${kmText(g.distance_km)}</b><span>↑${gainText(g.gain_m)}</span></span>
          <span class="item-meta">${PIN}${esc(g.area)}</span>
          <span class="gpx-tags">${(g.surfaces || []).map(s => `<span class="tagc">${esc(s)}</span>`).join("")}</span>
          <span class="gpx-who">${esc(nickOf(g.player_id))}</span>
        </span>
      </button></li>`).join("")}</ul>`
    : `<p class="empty">${k ? "이 거리에는 아직 올라온 GPX가 없습니다." : "아직 올라온 GPX가 없습니다. 첫 코스를 기다립니다."}</p>`}`;
  app.querySelectorAll("[data-dist]").forEach(b => (b.onclick = () => { state.gpxDist = b.dataset.dist; viewGpx(); }));
  app.querySelectorAll("[data-sort]").forEach(b => (b.onclick = () => { state.gpxSort = b.dataset.sort; viewGpx(); }));
  app.querySelectorAll("[data-gpx]").forEach(b => (b.onclick = () => openGpx(b.dataset.gpx)));
  $("#gpx-new").onclick = () => (state.me ? openGpxForm() : needLogin());
  $("#place-toggle").onclick = () => { state.showPlaces = !state.showPlaces; localStorage.setItem("stb-places-off", state.showPlaces ? "0" : "1"); viewGpx(); };
  $("#course-toggle").onclick = () => { state.showCourses = !state.showCourses; localStorage.setItem("stb-courses-off", state.showCourses ? "0" : "1"); viewGpx(); };
  const ovEl = $("#gpx-overview");
  if (ovEl) drawOverview(ovEl, state.showCourses ? list.map((g, i) => ({ g, c: color(i) })) : []);
  renderWalk();
}
// 전체 지도: 보이는 코스를 한 지도에 모두 그린다. 선이나 출발점을 누르면 그 코스를 연다.
async function drawOverview(el, rows) {
  const k = await kakaoMap();
  if (!el || !el.isConnected) return;
  if (!k || !k.maps || !k.maps.Map) { el.remove(); return; }
  el.innerHTML = "";
  const map = new k.maps.Map(el, { center: new k.maps.LatLng(33.37, 126.55), level: 10 });
  map.addControl(new k.maps.ZoomControl(), k.maps.ControlPosition.RIGHT);
  map.setZoomable(false); // 휠은 페이지 스크롤에 쓰고, 확대는 오른쪽 버튼으로
  // 휴대폰: 지도가 손가락 스크롤을 잡지 않게 덮개를 씌워 두고, 누르면 그때부터 지도를 움직인다. 다시 "고정"을 누르면 덮는다.
  if (matchMedia("(pointer: coarse)").matches) {
    const cover = document.createElement("button");
    cover.type = "button"; cover.className = "gpx-cover"; cover.innerHTML = "<span>눌러서 지도 움직이기</span>";
    const lock = document.createElement("button");
    lock.type = "button"; lock.className = "gpx-lock"; lock.textContent = "지도 고정"; lock.hidden = true;
    cover.onclick = () => { cover.hidden = true; lock.hidden = false; };
    lock.onclick = () => { cover.hidden = false; lock.hidden = true; };
    el.append(cover, lock);
  }
  // 전체화면: 지도를 화면 가득 키운다(아이폰은 요소 전체화면을 못 해서 CSS로 덮는다). Esc나 같은 버튼으로 돌아온다.
  const full = document.createElement("button");
  full.type = "button"; full.className = "gpx-full"; full.setAttribute("aria-label", "지도 전체화면");
  const FULL_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const FULL_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  full.innerHTML = FULL_ON;
  const setFull = on => {
    const c = map.getCenter();
    el.classList.toggle("full", on); document.body.classList.toggle("map-full", on);
    full.innerHTML = on ? FULL_OFF : FULL_ON; full.setAttribute("aria-label", on ? "전체화면 닫기" : "지도 전체화면");
    map.setZoomable(on);
    setTimeout(() => { map.relayout(); map.setCenter(c); }, 30);
  };
  full.onclick = () => setFull(!el.classList.contains("full"));
  const esc = e => { if (!el.isConnected) return document.removeEventListener("keydown", esc); if (e.key === "Escape" && el.classList.contains("full") && !$("#dlg").open) setFull(false); };
  document.addEventListener("keydown", esc);
  document.body.classList.remove("map-full");
  el.append(full);
  const all = new k.maps.LatLngBounds(), lines = {};
  let any = false;
  ov = { k, map, pins: {}, line: null };
  rows.forEach(({ g, c }) => {
    const path = (g.shape || []).map(p => new k.maps.LatLng(p[0], p[1]));
    if (path.length < 2) return;
    any = true; path.forEach(p => all.extend(p));
    const line = new k.maps.Polyline({ map, path, strokeWeight: 4, strokeColor: c, strokeOpacity: 0.9 });
    const hit = new k.maps.Polyline({ map, path, strokeWeight: 16, strokeColor: c, strokeOpacity: 0.01 }); // 손가락으로 누르기 쉽게
    lines[g.id] = line;
    const pin = document.createElement("button");
    pin.type = "button"; pin.className = "km-pin"; pin.style.setProperty("--c", c);
    pin.title = g.title; pin.setAttribute("aria-label", `${g.title} 열기`);
    pin.onclick = () => openGpx(g.id);
    new k.maps.CustomOverlay({ map, position: path[0], content: pin, xAnchor: 0.5, yAnchor: 0.5, clickable: true });
    const open = () => openGpx(g.id), on = () => line.setOptions({ strokeWeight: 7 }), off = () => line.setOptions({ strokeWeight: 4 });
    [line, hit].forEach(l => { k.maps.event.addListener(l, "click", open); k.maps.event.addListener(l, "mouseover", on); k.maps.event.addListener(l, "mouseout", off); });
  });
  // 목록 카드에 마우스를 올리면 지도에서 그 코스를 굵게
  document.querySelectorAll(".gpx-card[data-gpx]").forEach(b => {
    const l = lines[b.dataset.gpx]; if (!l) return;
    b.onmouseenter = () => l.setOptions({ strokeWeight: 7 }); b.onmouseleave = () => l.setOptions({ strokeWeight: 4 });
  });
  const places = state.showPlaces ? (state.places || []) : [];
  places.forEach(p => {
    const pos = new k.maps.LatLng(p.lat, p.lng);
    if (!any) all.extend(pos); // GPX가 없을 때만 가게에 맞춰 지도를 맞춘다
    const pin = document.createElement("button");
    pin.type = "button"; pin.className = "km-shop"; pin.title = p.name; pin.setAttribute("aria-label", `${p.name} 보기`);
    pin.innerHTML = `${shopIcon(p)}<span class="km-shop-n"></span><span class="km-shop-name">${esc(p.name)}</span>`;
    pin.onclick = () => openPlace(p.id);
    ov.pins[p.id] = pin;
    new k.maps.CustomOverlay({ map, position: pos, content: pin, xAnchor: 0.5, yAnchor: 0.5, clickable: true, zIndex: 3 });
  });
  const near = () => el.classList.toggle("near", map.getLevel() <= 9); // 가게 이름은 한 단계만 확대해도 보인다
  k.maps.event.addListener(map, "zoom_changed", near); setTimeout(near, 300);
  markWalk(); drawWalkLine();
  const fit = () => { map.relayout(); if (any || places.length) map.setBounds(all, 32, 32, 32, 32); };
  fit(); setTimeout(fit, 250);
}

/* ---------- 서트방 주민 가게 ---------- */
// GPX 지도 위에 가게 핀을 얹는다. 누구나 보고, 운영진만 넣고 뺀다. 가게를 골라 순서대로 잇는 걷는 길을 그린다.
const SHOP = '<svg class="shop-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 11.5V20h14v-8.5"/><path d="M10 20v-5h4v5"/></svg>';
// 업종별 가게 핀 아이콘 (Lucide utensils·coffee·bed·scissors·book-open, ISC 라이선스. 아령·약국 십자는 직접 그림)
const SHOP_IC = (d) => `<svg class="shop-ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const SHOP_KINDS = [
  [/한식|중식|일식|양식|치킨|아시아|음식|식당|분식|고기|막창|흑돼지|횟집|국수|밥|요리|피자|버거/, SHOP_IC('<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>')],
  [/카페|커피|간식|베이커리|빵|디저트|술집|바$/, SHOP_IC('<path d="M10 2v2"/><path d="M14 2v2"/><path d="M6 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>')],
  [/숙박|펜션|호텔|게스트|민박|스테이/, SHOP_IC('<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>')],
  [/미용|네일|헤어|미장원|뷰티/, SHOP_IC('<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>')],
  [/스포츠|운동|요가|필라테스|헬스|짐|러닝/, SHOP_IC('<path d="M6 6v12"/><path d="M18 6v12"/><path d="M3 9.5v5"/><path d="M21 9.5v5"/><path d="M6 12h12"/>')],
  [/학원|교습|서점|책|도서|공부|교육/, SHOP_IC('<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>')],
  [/약국|병원|의원|한의원/, SHOP_IC('<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/>')],
];
const shopIcon = p => (SHOP_KINDS.find(([re]) => re.test((p && p.category) || "")) || [0, SHOP])[1];
const JEJU_BOX = [33.1, 126.1, 33.6, 127.0];
const WALK_MAX = 25;
let ov = null; // 전체 지도 { k, map, pins, line }
const placeOf = id => (state.places || []).find(p => p.id === id);
const placeLink = p => p.kakao_id ? `https://place.map.kakao.com/${p.kakao_id}` : `https://map.kakao.com/link/map/${encodeURIComponent(p.name)},${p.lat},${p.lng}`;

function openPlace(id) {
  const p = placeOf(id), dlg = $("#dlg");
  if (!p) return;
  const inWalk = state.walk.includes(id);
  dlg.innerHTML = `
    <div class="sheet dg-sheet place-sheet">
      <button type="button" class="close" id="pl-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <p class="it-tags"><span class="tagc st-open">${SHOP}서트방 주민 가게</span>${p.category ? `<span class="tagc">${shopIcon(p) === SHOP ? "" : shopIcon(p)}${esc(p.category)}</span>` : ""}</p>
      <h2>${esc(p.name)}</h2>
      ${p.note ? `<p class="it-desc">${esc(p.note)}</p>` : ""}
      <dl class="it-info">${p.people ? `<dt>일하는 사람</dt><dd>${esc(p.people)}</dd>` : ""}<dt>주소</dt><dd>${esc(p.address || "-")}</dd></dl>
      <button type="button" class="btn" id="pl-walk">${inWalk ? "길 잇기에서 빼기" : `길 잇기에 넣기${state.walk.length ? ` (${state.walk.length + 1}번째)` : ""}`}</button>
      <a class="btn ghost gpx-dl" href="${esc(placeLink(p))}" target="_blank" rel="noopener">카카오맵에서 자세히 보기</a>
      ${state.adminToken ? `<button type="button" class="btn ghost" id="pl-edit">분류·소개·일하는 사람 고치기</button><button type="button" class="linkish" id="pl-rm">이 가게 빼기</button>` : ""}
    </div>`;
  $("#pl-close").onclick = () => dlg.close();
  $("#pl-walk").onclick = () => {
    if (inWalk) state.walk = state.walk.filter(x => x !== id);
    else if (state.walk.length >= WALK_MAX) return toast(`길 잇기는 ${WALK_MAX}곳까지 넣을 수 있습니다`, true);
    else state.walk.push(id);
    dlg.close(); markWalk(); renderWalk(); drawWalkLine();
    if (!inWalk && state.walk.length === 1) toast("다른 가게도 눌러 넣으면 길이 이어집니다");
  };
  const ed = $("#pl-edit", dlg); if (ed) ed.onclick = () => openPlaceEdit(p);
  const rm = $("#pl-rm", dlg);
  if (rm) rm.onclick = () => {
    if (rm.dataset.sure !== "1") { rm.dataset.sure = "1"; rm.textContent = "한 번 더 누르면 지도에서 빠집니다"; return; }
    busy(rm, async () => { await api.placeRemove(state.adminToken, id); state.walk = state.walk.filter(x => x !== id); await refresh(); dlg.close(); viewGpx(); toast("가게를 뺐습니다"); });
  };
  if (!dlg.open) dlg.showModal();
}

function openPlaceEdit(p) {
  const dlg = $("#dlg");
  dlg.innerHTML = `
    <form class="sheet" id="pe-form">
      <button type="button" class="close" id="pe-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2>${esc(p.name)}</h2>
      <label class="field">분류<input name="category" maxlength="20" autocomplete="off" value="${esc(p.category)}"></label>
      <label class="field">한 줄 소개<input name="note" maxlength="100" autocomplete="off" value="${esc(p.note)}" placeholder="예: 러너 할인"></label>
      <label class="field">일하는 사람<input name="people" maxlength="60" autocomplete="off" value="${esc(p.people || "")}" placeholder="예: 홍길동, 김서트"></label>
      <button class="btn" id="pe-go">고치기</button>
    </form>`;
  $("#pe-close").onclick = () => openPlace(p.id);
  $("#pe-form").onsubmit = e => {
    e.preventDefault();
    const f = e.target;
    busy($("#pe-go"), async () => { await api.placeEdit(state.adminToken, p.id, { category: f.category.value.trim(), note: f.note.value.trim(), people: f.people.value.trim() }); await refresh(); viewGpx(); openPlace(p.id); toast("고쳤습니다"); });
  };
}

// 지도 핀에 길 잇기 순서 번호를 붙인다
function markWalk() {
  if (!ov) return;
  Object.entries(ov.pins).forEach(([id, pin]) => {
    const n = state.walk.indexOf(id);
    pin.classList.toggle("on", n >= 0);
    pin.querySelector(".km-shop-n").textContent = n >= 0 ? n + 1 : "";
  });
}

function renderWalk() {
  const el = $("#walk-bar");
  if (!el) return;
  const ps = state.walk.map(placeOf).filter(Boolean);
  if (!ps.length) {
    el.innerHTML = state.showPlaces && (state.places || []).length ? `<p class="small walk-hint">${SHOP}가게를 눌러 "길 잇기"에 넣으면 순서대로 잇는 걷는 길을 볼 수 있습니다.</p>` : "";
    return;
  }
  const r = state.walkRoute, key = state.walk.join(","), ready = r && r.key === key;
  el.innerHTML = `
    <div class="walk">
      <ol class="walk-list">${ps.map(p => `<li><button type="button" data-walk-rm="${esc(p.id)}" aria-label="${esc(p.name)} 빼기">${esc(p.name)}<span aria-hidden="true">×</span></button></li>`).join("")}</ol>
      <p class="walk-sum">${ps.length < 2 ? "가게를 하나 더 넣으면 길이 이어집니다." : ready ? `<b>${kmText(r.km)}</b> <b class="walk-gain">${r.gain == null ? (r.eleFail ? "" : "↑ 계산 중") : `↑${gainText(r.gain)}`}</b> ${r.straight ? "직선으로 이은 거리 (걷는 길을 찾지 못했습니다)" : "걷는 길 기준"}` : "걷는 길을 찾는 중…"}</p>
      <div class="walk-btns">
        ${ready && ps.length > 1 ? `<button type="button" class="btn" id="walk-gpx">GPX 내려받기</button>` : ""}
        <button type="button" class="btn ghost" id="walk-clear">비우기</button>
      </div>
    </div>`;
  el.querySelectorAll("[data-walk-rm]").forEach(b => (b.onclick = () => { state.walk = state.walk.filter(x => x !== b.dataset.walkRm); markWalk(); renderWalk(); drawWalkLine(); }));
  $("#walk-clear").onclick = () => { state.walk = []; markWalk(); renderWalk(); drawWalkLine(); };
  const dl = $("#walk-gpx"); if (dl) dl.onclick = () => walkGpx(ps, r);
  if (ps.length > 1 && !ready && !walkBusy) findWalk();
}

// 걷는 길: OpenStreetMap 도보 길찾기(FOSSGIS, 무료). 실패하면 직선으로 잇는다.
let walkBusy = false;
async function findWalk() {
  const key = state.walk.join(","), ps = state.walk.map(placeOf).filter(Boolean);
  walkBusy = true;
  let route = null;
  try {
    const coords = ps.map(p => `${p.lng.toFixed(6)},${p.lat.toFixed(6)}`).join(";");
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 15000);
    const res = await fetch(`https://routing.openstreetmap.de/routed-foot/route/v1/foot/${coords}?overview=full&geometries=geojson`, { signal: ctl.signal, referrerPolicy: "origin" });
    clearTimeout(t);
    const j = await res.json();
    const rt = j && j.code === "Ok" && j.routes && j.routes[0];
    if (rt) route = { key, pts: rt.geometry.coordinates.map(c => [c[1], c[0]]), km: rt.distance / 1000, straight: false };
  } catch { /* 아래에서 직선으로 */ }
  if (!route) {
    let km = 0;
    for (let i = 1; i < ps.length; i++) km += hav([ps[i - 1].lat, ps[i - 1].lng], [ps[i].lat, ps[i].lng]) / 1000; // hav는 미터
    route = { key, pts: ps.map(p => [p.lat, p.lng]), km, straight: true };
  }
  walkBusy = false;
  if (state.walk.join(",") !== key) { if (state.walk.length > 1) findWalk(); return; }
  state.walkRoute = route;
  walkGain(route);
  renderWalk(); drawWalkLine();
}
// 누적고도: Open-Meteo 고도 API(무료, 키 없음, 90m 격자)로 약 40m마다 고도를 받아 오르막만 더한다
async function walkGain(route) {
  const pts = route.pts;
  let total = 0; const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(total += hav(pts[i - 1], pts[i])); // 미터
  const step = Math.max(40, total / 400), idx = [0];
  for (let i = 1, next = step; i < pts.length; i++) if (cum[i] >= next || i === pts.length - 1) { idx.push(i); next = cum[i] + step; }
  try {
    const ele = [];
    for (let k = 0; k < idx.length; k += 100) {
      const part = idx.slice(k, k + 100);
      const q = `latitude=${part.map(i => pts[i][0].toFixed(5)).join(",")}&longitude=${part.map(i => pts[i][1].toFixed(5)).join(",")}`;
      const j = await fetch(`https://api.open-meteo.com/v1/elevation?${q}`).then(res => res.json());
      if (!j || !Array.isArray(j.elevation)) throw new Error("ele");
      ele.push(...j.elevation);
    }
    const sm = ele.map((_, i) => { const a = ele.slice(Math.max(0, i - 1), i + 2); return a.reduce((x, y) => x + y, 0) / a.length; });
    let gain = 0;
    for (let i = 1; i < sm.length; i++) if (sm[i] > sm[i - 1]) gain += sm[i] - sm[i - 1];
    route.gain = Math.round(gain);
    route.eleAt = i => { let k = 0; while (k + 1 < idx.length && idx[k + 1] <= i) k++; return Math.round(ele[k]); };
  } catch { route.eleFail = true; }
  if (state.walkRoute === route) renderWalk();
}
function drawWalkLine() {
  if (!ov) return;
  if (ov.line) { ov.line.setMap(null); ov.line = null; }
  const r = state.walkRoute;
  if (state.walk.length < 2 || !r || r.key !== state.walk.join(",")) return;
  const { k, map } = ov, path = r.pts.map(p => new k.maps.LatLng(p[0], p[1]));
  ov.line = new k.maps.Polyline({ map, path, strokeWeight: 5, strokeColor: "#14573f", strokeOpacity: 0.95, strokeStyle: r.straight ? "shortdash" : "solid", zIndex: 2 });
  const b = new k.maps.LatLngBounds(); path.forEach(p => b.extend(p));
  map.setBounds(b, 40, 40, 40, 40);
}
function walkGpx(ps, r) {
  const x = s => String(s).replace(/[<>&"']/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c]));
  const name = `서트방 주민 가게 ${ps.length}곳`;
  const gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="seotbang.com" xmlns="http://www.topografix.com/GPX/1/1">
<metadata><name>${x(name)}</name></metadata>
${ps.map((p, i) => `<wpt lat="${p.lat}" lon="${p.lng}"><name>${i + 1}. ${x(p.name)}</name></wpt>`).join("\n")}
<trk><name>${x(ps.map(p => p.name).join(" - "))}</name><trkseg>
${r.pts.map((p, i) => `<trkpt lat="${p[0].toFixed(6)}" lon="${p[1].toFixed(6)}">${r.eleAt ? `<ele>${r.eleAt(i)}</ele>` : ""}</trkpt>`).join("\n")}
</trkseg></trk>
</gpx>`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([gpx], { type: "application/gpx+xml" }));
  a.download = `${name}.gpx`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// 운영진: 카카오 장소 검색으로 가게 넣기 (한 곳씩, 또는 이름 목록으로 여러 곳)
const PLACE_SEED = "구락\n나은이네막창\n남매네흑돼지 서귀포신시가지점\n던킨 서귀포혁신점\n루이네미장원\n리프\n리프 바이 서프아트\n마이빈스\n갈치요리전문점 만족한상회\n멕시코니\n모션플로우 트레이닝 센터\n블란디야\n삼계별장\n성산 타쿠마스시\n셀피아24시빨래방 신서귀포점\n소네네일\n스톤\n아웃투어\n아인스하나 퍼포먼스\n앙카페\n에가톳 라이브러리\n오조록\n오피스제주 사계점\n옹포별장가든\n요와묵\n우생당\n우애\n원픽수학교습소\n이루다잉글리쉬\n인디언키친 공항점\n정예 미용실\n제주 그믐\n제주몹시\n제주바오클럽\n청재설헌\n통낭식당\n틴우드맨\n한라약국\n해피제주";
const placeCat = c => { const s = String(c || "").split(">").map(t => t.trim()).filter(Boolean); return (s[1] || s[0] || "").slice(0, 20); };
// 카카오 검색에 지점 이름까지 붙이면 안 나오는 가게가 있어, 못 찾으면 마지막 낱말을 빼고 한 번 더 찾는다
async function searchPlaces(q) {
  const r = await searchPlacesOnce(q);
  const short = q.split(/\s+/).slice(0, -1).join(" ");
  return r.length || !short ? r : searchPlacesOnce(short);
}
async function searchPlacesOnce(q) {
  const k = await kakaoMap();
  if (!k || !k.maps || !k.maps.services) throw new Error("카카오 장소 검색을 불러오지 못했습니다");
  const ps = new k.maps.services.Places();
  const bounds = new k.maps.LatLngBounds(new k.maps.LatLng(JEJU_BOX[0], JEJU_BOX[1]), new k.maps.LatLng(JEJU_BOX[2], JEJU_BOX[3]));
  return new Promise(res => ps.keywordSearch(q, (data, status) => {
    if (status !== k.maps.services.Status.OK) return res([]);
    res(data.filter(d => /제주/.test(d.address_name)).slice(0, 5).map(d => ({
      name: d.place_name.slice(0, 40), category: placeCat(d.category_name), address: (d.road_address_name || d.address_name).slice(0, 120),
      lat: Number(d.y), lng: Number(d.x), kakao_id: d.id,
    })));
  }, { bounds, size: 5 }));
}
function openPlaceForm() {
  const dlg = $("#dlg"), have = new Set((state.places || []).map(p => p.kakao_id).filter(Boolean));
  dlg.innerHTML = `
    <div class="sheet dg-sheet">
      <button type="button" class="close" id="pf-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2>주민 가게 넣기</h2>
      <p class="small">가게 이름을 한 줄에 하나씩 적고 찾기를 누르면 카카오 장소 검색으로 제주 안에서 찾습니다. 맞는 곳을 고르고 넣으면 됩니다.</p>
      <label class="field">가게 이름<textarea id="pf-names" rows="6" placeholder="예: 구락">${(state.places || []).length ? "" : PLACE_SEED}</textarea></label>
      <button type="button" class="btn ghost" id="pf-find">찾기</button>
      <ol class="pf-list" id="pf-list"></ol>
      <button type="button" class="btn" id="pf-go" hidden>넣기</button>
    </div>`;
  $("#pf-close").onclick = () => dlg.close();
  let rows = [];
  const count = () => { const n = rows.filter((r, i) => $(`#pf-s${i}`) && $(`#pf-s${i}`).value !== "").length; const go = $("#pf-go"); go.hidden = !n; go.textContent = `${n}곳 넣기`; };
  $("#pf-find").onclick = () => busy($("#pf-find"), async () => {
    const names = [...new Set($("#pf-names").value.split("\n").map(s => s.trim()).filter(Boolean))].slice(0, 60);
    if (!names.length) return toast("가게 이름을 적어 주십시오", true);
    const list = $("#pf-list");
    list.innerHTML = ""; rows = [];
    for (const q of names) {
      const found = await searchPlaces(q).catch(e => { toast(e.message, true); return []; });
      const i = rows.length; rows.push({ q, found });
      const first = found.findIndex(f => !have.has(f.kakao_id));
      list.insertAdjacentHTML("beforeend", `<li><b>${esc(q)}</b>
        <select id="pf-s${i}"><option value="">넣지 않음</option>${found.map((f, j) => `<option value="${j}"${j === first ? " selected" : ""}${have.has(f.kakao_id) ? " disabled" : ""}>${esc(f.name)} · ${esc(f.category)} · ${esc(f.address)}${have.has(f.kakao_id) ? " (이미 있음)" : ""}</option>`).join("")}</select>
        ${found.length ? "" : `<span class="small pf-none">카카오 검색에서 찾지 못했습니다. 지도에서 가게 자리를 직접 눌러 넣을 수 있습니다.</span>`}
        <button type="button" class="linkish pf-pin" data-pin="${i}">${found.length ? "목록에 없으면 " : ""}지도에서 직접 찍기</button>
        <div class="pf-addr" id="pf-a${i}" hidden><input placeholder="주소로 찾기 (예: 제주시 남광북1길 1)" autocomplete="off"><button type="button" class="btn ghost small-btn">찾기</button></div>
        <div class="pf-map" id="pf-m${i}" hidden></div></li>`);
      $(`#pf-s${i}`).onchange = count;
      list.querySelector(`[data-pin="${i}"]`).onclick = () => pinPlace(i);
      await new Promise(r => setTimeout(r, 120)); // 검색을 몰아서 보내지 않는다
    }
    count();
  });
  // 검색에 안 나오는 가게: 작은 지도를 눌러 자리를 정한다(주소는 좌표로 찾아 채움)
  const pinPlace = async i => {
    const box = $(`#pf-m${i}`), k = await kakaoMap();
    if (!k || !k.maps || !k.maps.services) return toast("지도를 불러오지 못했습니다", true);
    box.hidden = false; box.innerHTML = "";
    const ab = $(`#pf-a${i}`); ab.hidden = false;
    const map = new k.maps.Map(box, { center: new k.maps.LatLng(33.37, 126.55), level: 10 });
    map.addControl(new k.maps.ZoomControl(), k.maps.ControlPosition.RIGHT);
    const marker = new k.maps.Marker(), geo = new k.maps.services.Geocoder();
    const go = () => {
      const q = ab.querySelector("input").value.trim(); if (!q) return;
      geo.addressSearch(q, (res, st) => {
        if (st !== k.maps.services.Status.OK || !res[0]) return toast("주소를 찾지 못했습니다", true);
        const ll = new k.maps.LatLng(Number(res[0].y), Number(res[0].x));
        map.setLevel(3); map.setCenter(ll); setSpot(ll);
      });
    };
    ab.querySelector("button").onclick = go;
    ab.querySelector("input").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); go(); } };
    k.maps.event.addListener(map, "click", e => setSpot(e.latLng));
    function setSpot(ll) {
      marker.setPosition(ll); marker.setMap(map);
      geo.coord2Address(ll.getLng(), ll.getLat(), (res, st) => {
        const a = st === k.maps.services.Status.OK && res[0] ? ((res[0].road_address && res[0].road_address.address_name) || res[0].address.address_name) : "";
        const row = rows[i], spot = { name: row.q.slice(0, 40), category: "", address: a.slice(0, 120), lat: ll.getLat(), lng: ll.getLng(), kakao_id: null };
        row.found = row.found.filter(f => f.kakao_id); row.found.push(spot);
        const sel = $(`#pf-s${i}`), j = row.found.length - 1;
        [...sel.options].forEach(o => { if (o.dataset.pin) o.remove(); });
        sel.insertAdjacentHTML("beforeend", `<option value="${j}" data-pin="1">지도에서 찍은 자리 · ${esc(a || "주소 없음")}</option>`);
        sel.value = String(j); count();
      });
    }
    setTimeout(() => map.relayout(), 50);
    toast("주소로 찾거나, 지도를 확대해 가게 자리를 눌러 주십시오");
  };
  $("#pf-go").onclick = () => busy($("#pf-go"), async () => {
    let ok = 0; const fail = [];
    for (let i = 0; i < rows.length; i++) {
      const v = $(`#pf-s${i}`).value; if (v === "") continue;
      const f = rows[i].found[Number(v)];
      try { await api.placeAdd(state.adminToken, { ...f, note: "" }); ok++; } catch (e) { fail.push(`${rows[i].q}: ${e.message}`); }
    }
    await refresh(); dlg.close(); viewGpx();
    toast(fail.length ? `${ok}곳 넣었습니다. ${fail.length}곳은 못 넣었습니다` : `${ok}곳 넣었습니다`, !!fail.length);
  });
  if (!dlg.open) dlg.showModal();
}

// 카카오맵: 상세를 열 때만 불러온다
let kmapLoad = null;
function kakaoMap() {
  if (!cfg.kakaoKey) return Promise.resolve(null);
  if (!kmapLoad) kmapLoad = new Promise(res => {
    const s = document.createElement("script");
    s.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(cfg.kakaoKey)}&libraries=services&autoload=false`;
    s.onload = () => { try { window.kakao.maps.load(() => res(window.kakao)); } catch { res(null); } };
    s.onerror = () => { kmapLoad = null; res(null); };
    document.head.appendChild(s);
    setTimeout(() => res(null), 12000);
  });
  return kmapLoad;
}
async function drawMap(el, track) {
  const k = await kakaoMap();
  if (!el.isConnected) return;
  if (!k || !k.maps || !k.maps.Map) { el.innerHTML = `${shapeSvg(track, "gpx-shape big")}<span class="gpx-map-msg">지도를 불러오지 못해 코스 모양만 보여 드립니다.</span>`; return; }
  el.innerHTML = "";
  const path = track.map(p => new k.maps.LatLng(p[0], p[1]));
  const map = new k.maps.Map(el, { center: path[0], level: 7 });
  map.addOverlayMapTypeId(k.maps.MapTypeId.TERRAIN);
  map.addControl(new k.maps.ZoomControl(), k.maps.ControlPosition.RIGHT);
  new k.maps.Polyline({ map, path, strokeWeight: 5, strokeColor: "#e64100", strokeOpacity: 0.9 });
  const dot = (pos, t, cls) => new k.maps.CustomOverlay({ map, position: pos, content: `<span class="km-dot ${cls}">${t}</span>`, yAnchor: 1.3 });
  dot(path[path.length - 1], "도착", "end"); dot(path[0], "출발", "start");
  const b = new k.maps.LatLngBounds(); path.forEach(p => b.extend(p));
  const fit = () => { map.relayout(); map.setBounds(b, 24, 24, 24, 24); };
  fit(); setTimeout(fit, 250);
}

async function openGpx(id) {
  const dlg = $("#dlg"), g = openGpxs().find(x => x.id === id);
  if (!g) return;
  const mine = !!state.me && g.player_id === state.me.id;
  dlg.innerHTML = `
    <div class="sheet dg-sheet gpx-sheet">
      <button type="button" class="close" id="gx-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <div class="gpx-map" id="gpx-map"><span class="gpx-map-msg">지도를 불러오는 중…</span></div>
      <p class="it-tags">${(g.surfaces || []).map(s => `<span class="tagc st-open">${esc(s)}</span>`).join("")}<span class="tagc">${esc(gpxSource(g))}</span></p>
      <h2>${esc(g.title)}</h2>
      <p class="gpx-big"><b>${kmText(g.distance_km)}</b><span>누적고도 ${gainText(g.gain_m)}</span></p>
      <div class="gpx-elev" id="gpx-elev"></div>
      ${g.description ? `<p class="it-desc">${esc(g.description)}</p>` : ""}
      <dl class="it-info"><dt>지역</dt><dd>${esc(g.area)}</dd><dt>출처</dt><dd>${esc(gpxSource(g))}</dd><dt>올린 사람</dt><dd>${byLink(g.player_id)}</dd><dt>올린 날</dt><dd>${new Date(g.created_at).toLocaleDateString("ko-KR", { year: "numeric", month: "numeric", day: "numeric" })}</dd></dl>
      ${g.gpx_url ? (state.me ? `<a class="btn gpx-dl" href="${esc(gpxDownload(g))}" download="${esc(g.title)}.gpx">GPX 내려받기</a>`
        : `<button type="button" class="btn gpx-dl" id="gx-dl-login">GPX 내려받기</button><p class="small gx-dl-note">카카오 로그인이 필요합니다.</p>`) : ""}
      ${cfg.kakaoKey ? `<button type="button" class="btn kakao" id="gx-kakao">${TALK}카카오톡으로 보내기</button>` : ""}
      <button type="button" class="btn ghost" id="gx-share">${SHARE}${cfg.kakaoKey ? "다른 곳에 공유하기" : "이 GPX 공유하기"}</button>
      ${mine ? `<button type="button" class="btn ghost" id="gx-edit">GPX 정보 고치기</button><button type="button" class="linkish" id="gx-del">이 GPX 지우기</button>` : ""}
      ${!mine && state.adminToken ? `<button type="button" class="linkish" id="gx-rm">운영진 권한으로 내리기</button>` : ""}
    </div>`;
  $("#gx-close").onclick = () => dlg.close();
  if (location.hash !== `#/gpx/${id}`) history.replaceState(null, "", `#/gpx/${id}`);
  $("#gx-share").onclick = () => shareGpx(g);
  const dlLogin = $("#gx-dl-login", dlg); if (dlLogin) dlLogin.onclick = () => openLogin("카카오 로그인이 필요합니다.");
  if (cfg.kakaoKey) { kakao(); $("#gx-kakao").onclick = () => sendKakaoGpx(g); }
  const ed = $("#gx-edit", dlg); if (ed) ed.onclick = () => openGpxForm(g);
  const del = $("#gx-del", dlg);
  if (del) del.onclick = () => {
    if (del.dataset.sure !== "1") { del.dataset.sure = "1"; del.textContent = "한 번 더 누르면 지워집니다. 되돌릴 수 없습니다."; return; }
    busy(del, async () => { await api.gpxDelete(state.me, id); await refresh(); dlg.close(); viewGpx(); toast("GPX를 지웠습니다"); });
  };
  const rm = $("#gx-rm", dlg); if (rm) rm.onclick = () => openGpxRemove(g);
  if (!dlg.open) dlg.showModal();
  let track = g.track;
  if (!track) { try { track = g.track = await api.gpxTrack(id); } catch { track = null; } }
  const mapEl = $("#gpx-map");
  if (!mapEl || !mapEl.isConnected) return;
  if (!track) { mapEl.innerHTML = `${shapeSvg(g.shape, "gpx-shape big")}<span class="gpx-map-msg">경로를 불러오지 못했습니다.</span>`; return; }
  $("#gpx-elev").innerHTML = elevSvg(track, g.distance_km);
  drawMap(mapEl, track);
}

// 운영진: 사유를 적고 내리기 (올린 사람 알림에 사유가 보인다)
function openGpxRemove(g) {
  const dlg = $("#dlg");
  dlg.innerHTML = `
    <form class="sheet" id="gr-form">
      <button type="button" class="close" id="gr-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2>GPX 내리기</h2>
      <p>${esc(g.title)} · ${esc(nickOf(g.player_id))}</p>
      <label class="field">삭제 사유<input name="reason" maxlength="200" placeholder="올린 사람 알림에 그대로 보입니다" autocomplete="off" required></label>
      <button class="btn" id="gr-go">내리기</button>
    </form>`;
  $("#gr-close").onclick = () => dlg.close();
  $("#gr-form").onsubmit = e => {
    e.preventDefault();
    const reason = e.target.reason.value.trim();
    if (!reason) return toast("삭제 사유를 적어 주십시오", true);
    busy($("#gr-go"), async () => {
      await api.gpxRemove(state.adminToken, g.id, reason); await refresh(); dlg.close(); route();
      toast("GPX를 내렸습니다. 올린 사람에게 사유가 알림으로 갑니다");
    });
  };
  if (!dlg.open) dlg.showModal();
}

function sendKakaoGpx(g) {
  const K = window.Kakao;
  if (!K || !K.isInitialized || !K.isInitialized()) { kakao(); toast("카카오톡을 불러오는 중입니다. 다시 눌러 주십시오"); return; }
  const url = gpxUrl(g);
  try {
    K.Share.sendDefault({
      objectType: "feed",
      content: {
        title: `[GPX] ${g.title}`,
        description: `${kmText(g.distance_km)} · 누적고도 ${gainText(g.gain_m)} · ${g.area}`,
        imageUrl: g.thumb_url, imageWidth: 800, imageHeight: 400,
        link: { mobileWebUrl: url, webUrl: url },
      },
      buttons: [{ title: "GPX 보기", link: { mobileWebUrl: url, webUrl: url } }],
    });
  } catch { toast("카카오톡 공유가 열리지 않습니다. 링크 공유를 쓰면 됩니다"); }
}
async function shareGpx(g) {
  const url = gpxUrl(g), text = `[GPX] ${g.title}, ${kmText(g.distance_km)} · 누적고도 ${gainText(g.gain_m)}`;
  if (navigator.share) {
    try { await navigator.share({ title: g.title, text, url }); return; }
    catch (e) { if (e && e.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); toast("링크를 복사했습니다. 톡방에 붙여 넣으면 됩니다"); }
  catch { window.prompt("이 링크를 복사해 주십시오", url); }
}

// GPX 올리기 / 고치기(g를 넘기면 고치기: 파일과 경로는 그대로)
function openGpxForm(g) {
  const dlg = $("#dlg"), ed = !!g;
  dlg.innerHTML = `
    <form class="sheet dg-sheet" id="gx-form" novalidate>
      <button type="button" class="close" id="gf-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2>${ed ? "GPX 정보 고치기" : "GPX 올리기"}</h2>
      ${ed ? `<div class="gpx-prev">${shapeSvg(g.shape, "gpx-shape big")}</div>` : `<label class="pick"><input type="file" id="gf-file"><span>GPX 파일 고르기 (20MB까지)</span></label>
      <div class="gpx-prev" id="gf-prev" hidden></div>`}
      <label class="field">제목<input name="title" maxlength="40" placeholder="예: 협재 선셋 7K" autocomplete="off"></label>
      <label class="field">지역<input name="area" maxlength="20" placeholder="예: 한림읍" autocomplete="off"></label>
      <div class="gpx-nums">
        <label class="field">거리<span class="price-in"><input name="distance" inputmode="decimal" maxlength="7" autocomplete="off"><span>km</span></span></label>
        <label class="field">누적고도<span class="price-in"><input name="gain" inputmode="numeric" maxlength="5" autocomplete="off"><span>m</span></span></label>
      </div>
      <p class="small gf-hint">${ed ? "대회 공식 거리·고도로 바꿔도 됩니다." : "파일을 고르면 GPX로 계산해 채웁니다. 대회 공식값으로 고쳐도 됩니다."}</p>
      <fieldset class="modes surf">
        <legend>노면 (여러 개 고를 수 있음)</legend>
        ${SURFACES.map(s => `<label class="mode-opt"><input type="checkbox" name="surf" value="${s}"><span><b>${s}</b></span></label>`).join("")}
      </fieldset>
      <fieldset class="modes">
        <legend>출처</legend>
        ${Object.entries(GPX_SOURCES).map(([k, t]) => `<label class="mode-opt"><input type="radio" name="source" value="${k}"><span><b>${t}</b></span></label>`).join("")}
        <input name="source_note" maxlength="40" placeholder="출처를 직접 적어 주십시오" autocomplete="off" hidden>
      </fieldset>
      <label class="field">한 줄 설명<textarea name="description" maxlength="200" rows="2" placeholder="코스 특징, 주의할 점 (선택)"></textarea></label>
      <button class="btn" id="gf-go">${ed ? "고치기" : "올리기"}</button>
      ${ed ? `<button type="button" class="btn ghost" id="gf-back">고치지 않고 돌아가기</button>` : ""}
    </form>`;
  const f = $("#gx-form");
  let file = null;
  $("#gf-close").onclick = () => dlg.close();
  const srcNote = () => { f.source_note.hidden = f.source.value !== "custom"; };
  f.querySelectorAll("input[name=source]").forEach(r => (r.onchange = srcNote));
  f.distance.oninput = () => { f.distance.value = f.distance.value.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1"); };
  f.gain.oninput = () => { f.gain.value = f.gain.value.replace(/\D/g, ""); };
  if (ed) {
    f.title.value = g.title; f.area.value = g.area; f.distance.value = Number(g.distance_km); f.gain.value = g.gain_m;
    f.description.value = g.description || ""; f.source.value = g.source; f.source_note.value = g.source_note || "";
    f.querySelectorAll("input[name=surf]").forEach(c => (c.checked = (g.surfaces || []).includes(c.value)));
    srcNote();
    $("#gf-back").onclick = () => openGpx(g.id);
  } else {
    const inp = $("#gf-file"), prev = $("#gf-prev");
    inp.onchange = async () => {
      const fl = inp.files[0]; if (!fl) return;
      if (fl.size > GPX_MAX) { inp.value = ""; return toast("GPX 파일은 20MB까지 올릴 수 있습니다", true); }
      try {
        const text = await fl.text(), { pts, name } = parseGpx(text), st = gpxStats(pts);
        file = { text, pts, st };
        prev.innerHTML = shapeSvg(simplify(firstPass(pts), 200), "gpx-shape big"); prev.hidden = false;
        inp.nextElementSibling.textContent = "다른 GPX 고르기";
        f.distance.value = st.km.toFixed(2); f.gain.value = st.gain;
        if (!f.title.value && name) f.title.value = name;
        if (!st.hasEle) toast("이 파일에는 고도 정보가 없습니다. 누적고도를 직접 적어 주십시오");
      } catch (e) { file = null; inp.value = ""; prev.hidden = true; toast(e.message, true); }
    };
  }
  f.onsubmit = e => {
    e.preventDefault();
    const title = f.title.value.trim(), area = f.area.value.trim(), distance = parseFloat(f.distance.value), gain = parseInt(f.gain.value, 10);
    const surfaces = [...f.querySelectorAll("input[name=surf]:checked")].map(c => c.value), source = f.source.value, source_note = f.source_note.value.trim();
    if (!ed && !file) return toast("GPX 파일을 먼저 골라 주십시오", true);
    if (!title) { f.title.focus(); return toast("제목이 비어 있습니다", true); }
    if (!area) { f.area.focus(); return toast("지역이 비어 있습니다", true); }
    if (!(distance > 0) || distance > 1000) { f.distance.focus(); return toast("거리를 다시 확인해 주십시오", true); }
    if (!(gain >= 0) || gain > 30000) { f.gain.focus(); return toast("누적고도를 다시 확인해 주십시오", true); }
    if (!surfaces.length) return toast("노면을 하나 이상 골라 주십시오", true);
    if (!source) return toast("출처를 골라 주십시오", true);
    if (source === "custom" && !source_note) { f.source_note.focus(); return toast("출처를 직접 적어 주십시오", true); }
    const d = { title, area, distance, gain, surfaces, source, source_note, description: f.description.value.trim() };
    busy($("#gf-go"), async () => {
      if (ed) {
        await api.gpxEdit(state.me, g.id, d);
        await refresh(); viewGpx(); openGpx(g.id); toast("GPX 정보를 고쳤습니다");
        return;
      }
      const hasEle = file.st.hasEle;
      const shape = simplify(firstPass(file.pts), 80).map(p => roundPt(p, false)), track = simplify(file.pts, 800).map(p => roundPt(p, hasEle));
      const png = await gpxThumb(simplify(firstPass(file.pts), 400), d);
      const id = await api.gpxPost(state.me, { ...d, shape, track }, new Blob([file.text], { type: "application/gpx+xml" }), png);
      await refresh(); state.gpxDist = ""; history.replaceState(null, "", "#/gpx"); viewGpx(); if (id) openGpx(id);
      toast("GPX를 올렸습니다");
    });
  };
  if (!dlg.open) dlg.showModal();
}

/* ---------- 대회 캘린더 ---------- */
// 아이콘: 달력 + 깃발
const TAB_RACE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M8 3v4M16 3v4M3.500 10h17"/><path d="M10 18.500v-5.500h4.500l-1 1.250 1 1.250H10"/></svg>';
const RACE_KIND = { trail: "트레일", road: "로드" };
const RACE_REGION = { jeju: "제주", korea: "국내", abroad: "해외" };
const RACE_FILTERS = [["", "전체"], ["open", "신청 중"], ["jeju", "제주"], ["trail", "트레일"], ["road", "로드"], ["abroad", "해외"]];
// 날짜는 한국 시간 기준 "YYYY-MM-DD" 글자로 비교한다
const todayStr = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
const dOf = s => new Date(s + "T00:00:00");
const md = s => { const d = dOf(s); return `${d.getMonth() + 1}/${d.getDate()}`; };
const mdw = s => { const d = dOf(s); return `${d.getMonth() + 1}/${d.getDate()}(${WEEK[d.getDay()]})`; };
const daysTo = s => Math.round((dOf(s) - dOf(todayStr())) / 864e5);
const raceOf = id => (state.races || []).find(r => r.id === id);
const raceDone = (r, t = todayStr()) => !!r.race_start && (r.race_end || r.race_start) < t;
// 신청 상태: open(신청 중) / soon(곧 시작) / closed(마감) / none(모름)
function regState(r, t = todayStr()) {
  if (r.reg_open && t < r.reg_open) return { k: "soon", text: `신청 ${md(r.reg_open)}부터` };
  if (r.reg_close && t > r.reg_close) return { k: "closed", text: "신청 마감" };
  if (r.reg_close) return { k: "open", text: `신청 중 · ${md(r.reg_close)} 마감` };
  if (r.reg_open) return { k: "open", text: "신청 중" };
  return { k: "none", text: "" };
}
const raceWhen = r => !r.race_start ? "날짜 미정" : r.race_end && r.race_end !== r.race_start ? `${mdw(r.race_start)} ~ ${mdw(r.race_end)}` : mdw(r.race_start);
const raceRegText = r => {
  const st = regState(r);
  const span = r.reg_open && r.reg_close ? `${md(r.reg_open)} ~ ${md(r.reg_close)}` : r.reg_close ? `${md(r.reg_close)} 마감` : r.reg_open ? `${md(r.reg_open)}부터` : "";
  return [st.k === "closed" ? "마감" : span, r.reg_note].filter(Boolean).join(" · ") || "미정";
};
function raceMatch(r, f) {
  if (!f) return true;
  if (f === "open") return regState(r).k === "open";
  if (f === "trail" || f === "road") return r.kind === f;
  return r.region === f;
}

function viewRace() {
  const app = $("#app"), t = todayStr(), f = state.raceFilter || "";
  const all = state.races || [];
  const live = all.filter(r => !raceDone(r, t));
  const past = all.filter(r => raceDone(r, t)).sort((a, b) => b.race_start.localeCompare(a.race_start));
  const list = live.filter(r => raceMatch(r, f));
  const dated = list.filter(r => r.race_start).sort((a, b) => a.race_start.localeCompare(b.race_start) || a.name.localeCompare(b.name, "ko"));
  // 미정은 메모에 적힌 지난 대회 날짜("2026년엔 6/7", "9월") 순으로
  const hint = r => { const m = /(\d{1,2})\/(\d{1,2})/.exec(r.note || "") || /(\d{1,2})월/.exec(r.note || ""); return m ? Number(m[1]) * 100 + Number(m[2] || 15) : 9999; };
  const tbd = list.filter(r => !r.race_start).sort((a, b) => hint(a) - hint(b) || a.name.localeCompare(b.name, "ko"));
  const openN = live.filter(r => regState(r, t).k === "open").length;
  // 달마다 묶는다
  const months = [];
  dated.forEach(r => { const k = r.race_start.slice(0, 7); const m = months[months.length - 1]; if (m && m.k === k) m.rs.push(r); else months.push({ k, rs: [r] }); });
  const monthTitle = k => { const [y, m] = k.split("-"); return `${y === t.slice(0, 4) ? "" : `${y}년 `}${Number(m)}월`; };
  app.innerHTML = `
    <section class="dg-head bib bib-mini">${PINS}${shareBtn()}
      <div>
        <h1>${TAB_RACE}대회</h1>
        <p class="lede">트레일·로드 대회 날짜와 신청 기간</p>
      </div>
      ${state.adminToken ? `<button type="button" class="btn" id="race-new">대회 넣기</button>` : ""}
    </section>
    <p class="head-note">${openN ? `지금 신청할 수 있는 대회 <b>${openN}</b>개` : "신청 전에 공식 사이트에서 날짜를 꼭 확인해 주세요"}</p>
    <div class="chips race-chips" role="tablist" aria-label="대회 종류">
      ${RACE_FILTERS.map(([v, txt]) => { const n = live.filter(r => raceMatch(r, v)).length; return `<button type="button" role="tab" data-rf="${v}" aria-selected="${f === v}"${n ? "" : ' class="zero"'}><span>${txt}</span><b>${n}</b></button>`; }).join("")}
    </div>
    <div class="gpx-tools race-tools"><span class="gpx-count">대회 ${list.length}개</span>
      <div class="seg" role="group" aria-label="보기">${[["cal", "달력"], ["list", "목록"]].map(([v, txt]) => `<button type="button" data-rv="${v}" aria-pressed="${state.raceView === v}">${txt}</button>`).join("")}</div>
    </div>
    ${state.raceView === "cal" ? raceCalHtml(all.filter(r => raceMatch(r, f)), t) : `
    ${months.map(m => `<h2 class="race-month">${monthTitle(m.k)}</h2><ul class="race-list">${m.rs.map(r => raceCard(r, m.k)).join("")}</ul>`).join("")}
    ${tbd.length ? `<h2 class="race-month">날짜 미정</h2><ul class="race-list">${tbd.map(r => raceCard(r)).join("")}</ul>` : ""}
    ${!list.length ? `<p class="empty">${f ? "이 종류에는 다가오는 대회가 없습니다." : "아직 넣은 대회가 없습니다."}</p>` : ""}`}
    ${past.length && state.raceView !== "cal" ? `<button type="button" class="linkish race-past-btn" id="race-past" aria-expanded="${state.racePast}">${state.racePast ? "지난 대회 접기" : `지난 대회 ${past.length}개 보기`}</button>
      ${state.racePast ? `<ul class="race-list past">${past.map(r => raceCard(r)).join("")}</ul>` : ""}` : ""}
    <p class="small race-src">날짜는 각 대회 공식 사이트, 마라톤온라인, UTMB·ITRA를 보고 운영진이 적습니다. 바뀔 수 있으니 신청 전에 공식 사이트를 확인해 주세요.</p>`;
  app.querySelectorAll("[data-rf]").forEach(b => (b.onclick = () => { state.raceFilter = b.dataset.rf; redrawChips(viewRace); }));
  app.querySelectorAll("[data-race]").forEach(b => (b.onclick = () => openRace(b.dataset.race)));
  const pb = $("#race-past"); if (pb) pb.onclick = () => { state.racePast = !state.racePast; viewRace(); };
  app.querySelectorAll("[data-rv]").forEach(b => (b.onclick = () => { state.raceView = b.dataset.rv; localStorage.setItem("stb-race-view", state.raceView); viewRace(); }));
  app.querySelectorAll("[data-rm]").forEach(b => (b.onclick = () => { state.raceSlide = b.dataset.rm > state.raceMonth ? "next" : "prev"; state.raceMonth = b.dataset.rm; state.raceDay = ""; viewRace(); }));
  // 달력을 손가락으로 좌우로 밀면 달 넘기기
  const cal = app.querySelector(".race-cal");
  if (cal) {
    const g = cal.querySelector(".rc-grid");
    if (state.raceSlide && g && !matchMedia("(prefers-reduced-motion: reduce)").matches) g.classList.add("rc-in-" + state.raceSlide);
    state.raceSlide = "";
    // 끄는 동안 달력이 손가락을 따라 움직이고, 충분히 밀면 그 방향으로 빠지며 옆 달로 넘어간다
    let sx = 0, sy = 0, dx = 0, on = false, dir = "";
    const reset = () => { if (!g) return; g.style.transition = "transform .2s ease-out, opacity .2s"; g.style.transform = ""; g.style.opacity = ""; };
    cal.addEventListener("touchstart", e => { if (e.touches.length !== 1) return (on = false); on = true; dir = ""; dx = 0; sx = e.touches[0].clientX; sy = e.touches[0].clientY; if (g) g.style.transition = "none"; }, { passive: true });
    cal.addEventListener("touchmove", e => {
      if (!on || !g) return;
      const mx = e.touches[0].clientX - sx, my = e.touches[0].clientY - sy;
      if (!dir && Math.abs(mx) + Math.abs(my) > 8) dir = Math.abs(mx) > Math.abs(my) ? "x" : "y";
      if (dir !== "x") return;
      dx = mx;
      g.style.transform = `translateX(${dx}px)`;
      g.style.opacity = String(1 - Math.min(Math.abs(dx) / g.offsetWidth, 1) * .6);
    }, { passive: true });
    const end = () => {
      if (!on) return; on = false;
      if (dir !== "x" || Math.abs(dx) < Math.min(60, (g?.offsetWidth || 300) * .18)) return reset();
      const nav = cal.querySelector(`.rc-head .rc-nav:${dx < 0 ? "last" : "first"}-of-type`);
      if (!g || matchMedia("(prefers-reduced-motion: reduce)").matches) return nav?.click();
      g.style.transition = "transform .14s ease-in, opacity .14s";
      g.style.transform = `translateX(${dx < 0 ? -g.offsetWidth : g.offsetWidth}px)`;
      g.style.opacity = "0";
      setTimeout(() => nav?.click(), 140);
    };
    cal.addEventListener("touchend", end, { passive: true });
    cal.addEventListener("touchcancel", () => { on = false; reset(); }, { passive: true });
  }
  app.querySelectorAll("[data-rd]").forEach(b => (b.onclick = () => { state.raceDay = state.raceDay === b.dataset.rd ? "" : b.dataset.rd; viewRace(); }));
  const nb = $("#race-new"); if (nb) nb.onclick = () => openRaceForm(null);
}

// 달력 보기: 한 달 칸에 대회 날(트레일 주황·로드 초록 점)과 신청 마감일(테두리)을 찍고, 아래에 그 달(또는 고른 날)의 대회를 보여 준다
function raceCalHtml(rs, t) {
  const ym = d => d.slice(0, 7);
  const firstUp = rs.filter(r => r.race_start && !raceDone(r, t)).map(r => r.race_start).sort()[0];
  // 처음엔 가장 가까운 대회나 신청 마감이 있는 달
  const next = rs.flatMap(r => [r.race_start, r.reg_open, r.reg_close]).filter(d => d && d >= t).sort()[0];
  if (!state.raceMonth) state.raceMonth = ym(next || t);
  const cur = state.raceMonth, [y, m] = cur.split("-").map(Number);
  const shift = n => { const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
  const pad = n => String(n).padStart(2, "0");
  const days = new Date(y, m, 0).getDate(), lead = new Date(y, m - 1, 1).getDay();
  // 날마다: 대회(여러 날 대회는 기간 내내), 신청 마감
  const on = {}, close = {}, open = {};
  rs.forEach(r => {
    if (r.race_start) {
      const end = r.race_end || r.race_start;
      for (let d = dOf(r.race_start); d <= dOf(end); d.setDate(d.getDate() + 1)) {
        const k = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
        (on[k] = on[k] || []).push(r);
      }
    }
    if (r.reg_close) (close[r.reg_close] = close[r.reg_close] || []).push(r);
    if (r.reg_open) (open[r.reg_open] = open[r.reg_open] || []).push(r);
  });
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(`<span class="rc-cell rc-blank" aria-hidden="true"></span>`);
  for (let d = 1; d <= days; d++) {
    const k = `${cur}-${pad(d)}`, rr = on[k] || [], cc = close[k] || [], oo = open[k] || [];
    const cls = ["rc-cell", k === t ? "today" : "", k < t ? "past" : "", rr.length ? "has" : "", cc.length || oo.length ? "reg" : "", state.raceDay === k ? "sel" : ""].filter(Boolean).join(" ");
    cells.push(rr.length || cc.length || oo.length
      ? `<button type="button" class="${cls}" data-rd="${k}" aria-pressed="${state.raceDay === k}" aria-label="${m}월 ${d}일${rr.length ? ` 대회 ${rr.length}개` : ""}${oo.length ? ` 신청 시작 ${oo.length}개` : ""}${cc.length ? ` 신청 마감 ${cc.length}개` : ""}"><b>${d}</b>${rr.slice(0, 2).map(r => `<span class="rc-name ${r.kind}">${esc(r.name)}</span>`).join("")}${rr.length > 2 ? `<small class="rc-more">+${rr.length - 2}</small>` : ""}${oo.length ? `<span class="rc-tag open">신청</span>` : ""}${cc.length ? `<span class="rc-tag end">마감</span>` : ""}</button>`
      : `<span class="${cls}"><b>${d}</b></span>`);
  }
  // 어느 달이든 6줄로 채워 달을 넘겨도 달력 높이가 그대로
  while (cells.length < 42) cells.push(`<span class="rc-cell rc-blank" aria-hidden="true"></span>`);
  const inMonth = r => (r.race_start && (ym(r.race_start) === cur || ym(r.race_end || r.race_start) === cur)) || (r.reg_close && ym(r.reg_close) === cur) || (r.reg_open && ym(r.reg_open) === cur);
  const pick = state.raceDay ? [...new Set([...(on[state.raceDay] || []), ...(open[state.raceDay] || []), ...(close[state.raceDay] || [])])] : rs.filter(inMonth);
  pick.sort((a, b) => (a.race_start || "9").localeCompare(b.race_start || "9"));
  const title = state.raceDay ? `${m}월 ${Number(state.raceDay.slice(8))}일` : `${m}월 대회·신청`;
  const tbdN = rs.filter(r => !r.race_start && !raceDone(r, t)).length;
  return `
    <section class="race-cal" aria-label="${y}년 ${m}월 달력">
      <div class="rc-head">
        <button type="button" class="rc-nav" data-rm="${shift(-1)}" aria-label="이전 달"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        <h2>${y === Number(t.slice(0, 4)) ? "" : `${y}년 `}${m}월</h2>
        <button type="button" class="rc-nav" data-rm="${shift(1)}" aria-label="다음 달"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>
      <div class="rc-wk" aria-hidden="true">${WEEK.map(w => `<span>${w}</span>`).join("")}</div>
      <div class="rc-grid">${cells.join("")}</div>
      <p class="rc-legend"><span><i class="trail"></i>트레일 대회</span><span><i class="road"></i>로드 대회</span><span><em class="rc-tag open">신청</em>신청 시작</span><span><em class="rc-tag end">마감</em>신청 마감</span>${cur !== ym(t) ? `<button type="button" class="linkish" data-rm="${ym(t)}">이번 달</button>` : firstUp && ym(firstUp) !== cur ? `<button type="button" class="linkish" data-rm="${ym(firstUp)}">다음 대회로</button>` : ""}</p>
    </section>
    <h2 class="race-month">${title}</h2>
    ${pick.length ? `<ul class="race-list">${pick.map(r => raceCard(r, cur)).join("")}</ul>` : `<p class="empty">${state.raceDay ? "이 날엔 대회가 없습니다." : "이 달엔 대회가 없습니다. 옆 달로 넘겨 보세요."}</p>`}
    ${tbdN ? `<p class="small race-src">날짜 미정 대회 ${tbdN}개는 목록 보기에 있습니다.</p>` : ""}`;
}

// ym: 카드가 놓인 묶음의 달("2027-01"). 대회가 그 달이 아니면 날짜 칸에 달도 적는다(신청 때문에 다른 달 대회가 섞일 때, 지난 대회)
function raceCard(r, ym) {
  const st = regState(r), t = todayStr();
  const dd = r.race_start && !raceDone(r, t) ? daysTo(r.race_start) : null;
  const d = r.race_start ? dOf(r.race_start) : null;
  return `<li><button type="button" class="race-card k-${r.kind} rs-${st.k}${raceDone(r, t) ? " done" : ""}" data-race="${esc(r.id)}">
    <span class="race-date">${d ? `<b${ym === r.race_start.slice(0, 7) ? "" : ' class="md"'}>${ym === r.race_start.slice(0, 7) ? d.getDate() : md(r.race_start)}</b><small>${r.race_end && r.race_end !== r.race_start ? `~${md(r.race_end)}` : WEEK[d.getDay()]}</small>` : `<b class="tbd">미정</b>`}</span>
    <span class="race-body">
      <span class="item-title">${esc(r.name)}</span>
      <span class="item-meta">${PIN}${esc(r.place || RACE_REGION[r.region])}${r.distances ? ` · ${esc(r.distances)}` : ""}</span>
      <span class="race-tags"><span class="tagc k">${RACE_KIND[r.kind] || ""}</span>${st.text ? `<span class="tagc reg ${st.k}">${st.text}</span>` : ""}${!r.race_start && r.note ? `<span class="race-hint">${esc(r.note)}</span>` : ""}</span>
    </span>
    ${dd !== null ? `<span class="race-dd">${dd === 0 ? "D-DAY" : `D-${dd}`}</span>` : ""}
  </button></li>`;
}

function openRace(id) {
  const r = raceOf(id), dlg = $("#dlg");
  if (!r) return;
  history.replaceState(null, "", `#/race/${r.id}`);
  const st = regState(r);
  dlg.innerHTML = `
    <div class="sheet dg-sheet race-sheet">
      <button type="button" class="close" id="rc-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <p class="it-tags"><span class="tagc st-open">${RACE_KIND[r.kind] || ""}</span><span class="tagc">${RACE_REGION[r.region] || ""}</span>${st.text ? `<span class="tagc reg ${st.k}">${st.text}</span>` : ""}</p>
      <h2>${esc(r.name)}</h2>
      <dl class="it-info">
        <dt>대회</dt><dd>${raceWhen(r)}</dd>
        <dt>신청</dt><dd>${esc(raceRegText(r))}</dd>
        ${r.place ? `<dt>장소</dt><dd>${esc(r.place)}</dd>` : ""}
        ${r.distances ? `<dt>거리</dt><dd>${esc(r.distances)}</dd>` : ""}
        ${r.note ? `<dt>메모</dt><dd>${esc(r.note)}</dd>` : ""}
      </dl>
      ${r.reg_url ? `<a class="btn gpx-dl" href="${esc(r.reg_url)}" target="_blank" rel="noopener">${st.k === "closed" ? "신청 사이트" : "신청하러 가기"}</a>` : ""}
      ${r.url && r.url !== r.reg_url ? `<a class="btn ${r.reg_url ? "ghost " : ""}gpx-dl" href="${esc(r.url)}" target="_blank" rel="noopener">공식 사이트</a>` : ""}
      ${!r.url && !r.reg_url ? `<p class="small">신청 사이트 주소는 아직 적지 않았습니다.</p>` : ""}
      ${state.adminToken ? `<button type="button" class="btn ghost" id="rc-edit">고치기</button><button type="button" class="linkish" id="rc-rm">이 대회 빼기</button>` : ""}
    </div>`;
  const close = () => { dlg.close(); };
  $("#rc-close").onclick = close;
  dlg.addEventListener("close", () => { if (location.hash.startsWith("#/race/")) history.replaceState(null, "", "#/race"); }, { once: true });
  const ed = $("#rc-edit", dlg); if (ed) ed.onclick = () => openRaceForm(r);
  const rm = $("#rc-rm", dlg);
  if (rm) rm.onclick = () => {
    if (rm.dataset.sure !== "1") { rm.dataset.sure = "1"; rm.textContent = "한 번 더 누르면 캘린더에서 빠집니다"; return; }
    busy(rm, async () => { await api.raceRemove(state.adminToken, r.id); await refresh(); dlg.close(); viewRace(); toast("대회를 뺐습니다"); });
  };
  if (!dlg.open) dlg.showModal();
}

// 운영진: 대회 넣기·고치기. 모르는 날짜는 비워 두면 "미정"
function openRaceForm(r) {
  const dlg = $("#dlg"), v = r || { kind: "trail", region: "jeju" };
  const opt = (map, cur) => Object.entries(map).map(([k, txt]) => `<option value="${k}"${cur === k ? " selected" : ""}>${txt}</option>`).join("");
  dlg.innerHTML = `
    <form class="sheet race-form" id="rf-form" novalidate>
      <button type="button" class="close" id="rf-close" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2>${r ? "대회 고치기" : "대회 넣기"}</h2>
      <label class="field">대회 이름<input name="name" maxlength="60" autocomplete="off" value="${esc(v.name)}" placeholder="예: 트랜스제주 by UTMB"></label>
      <div class="rf-row"><label class="field">종류<select name="kind">${opt(RACE_KIND, v.kind)}</select></label><label class="field">지역<select name="region">${opt(RACE_REGION, v.region)}</select></label></div>
      <label class="field">장소<input name="place" maxlength="40" autocomplete="off" value="${esc(v.place)}" placeholder="예: 서귀포 돈내코"></label>
      <div class="rf-row"><label class="field">대회 날짜<input name="race_start" type="date" value="${esc(v.race_start)}"></label><label class="field">끝나는 날<input name="race_end" type="date" value="${esc(v.race_end)}"></label></div>
      <div class="rf-row"><label class="field">신청 시작<input name="reg_open" type="date" value="${esc(v.reg_open)}"></label><label class="field">신청 마감<input name="reg_close" type="date" value="${esc(v.reg_close)}"></label></div>
      <label class="field">신청 메모<input name="reg_note" maxlength="60" autocomplete="off" value="${esc(v.reg_note)}" placeholder="예: 추첨제, 10시 오픈"></label>
      <label class="field">거리<input name="distances" maxlength="80" autocomplete="off" value="${esc(v.distances)}" placeholder="예: 100K · 50K · 20K"></label>
      <label class="field">신청 사이트<input name="reg_url" type="url" maxlength="300" autocomplete="off" value="${esc(v.reg_url)}" placeholder="https:// (신청하는 곳)"></label>
      <label class="field">공식 사이트<input name="url" type="url" maxlength="300" autocomplete="off" value="${esc(v.url)}" placeholder="https:// (신청 사이트와 같으면 비워 두기)"></label>
      <label class="field">메모<input name="note" maxlength="100" autocomplete="off" value="${esc(v.note)}" placeholder="날짜 미정이면 예: 2026년엔 10/2~4"></label>
      <p class="small">모르는 날짜는 비워 두면 "미정"으로 보입니다. 하루짜리 대회는 끝나는 날을 비워 둡니다.</p>
      <button class="btn" id="rf-go">${r ? "고치기" : "넣기"}</button>
    </form>`;
  $("#rf-close").onclick = () => (r ? openRace(r.id) : dlg.close());
  $("#rf-form").onsubmit = e => {
    e.preventDefault();
    const f = e.target, val = n => f[n].value.trim();
    const d = Object.fromEntries(["name", "kind", "region", "place", "race_start", "race_end", "reg_open", "reg_close", "reg_note", "distances", "url", "reg_url", "note"].map(n => [n, val(n)]));
    if (!d.name) { f.name.focus(); return toast("대회 이름을 적어 주십시오", true); }
    if (d.race_end && !d.race_start) { f.race_start.focus(); return toast("대회 날짜(시작)를 먼저 적어 주십시오", true); }
    if (d.race_end && d.race_end < d.race_start) { f.race_end.focus(); return toast("끝나는 날이 대회 날짜보다 앞입니다", true); }
    if (d.reg_open && d.reg_close && d.reg_close < d.reg_open) { f.reg_close.focus(); return toast("신청 마감이 신청 시작보다 앞입니다", true); }
    if (d.url && !/^https?:\/\/\S+\.\S+/.test(d.url)) { f.url.focus(); return toast("공식 사이트 주소를 https:// 로 시작하게 적어 주십시오", true); }
    if (d.reg_url && !/^https?:\/\/\S+\.\S+/.test(d.reg_url)) { f.reg_url.focus(); return toast("신청 사이트 주소를 https:// 로 시작하게 적어 주십시오", true); }
    if (d.race_end === d.race_start) d.race_end = "";
    busy($("#rf-go"), async () => {
      const id = await api.raceSave(state.adminToken, r ? r.id : null, d);
      await refresh(); viewRace(); openRace(id || (r && r.id));
      toast(r ? "고쳤습니다" : "넣었습니다");
    });
  };
  if (!dlg.open) dlg.showModal();
}

/* ---------- 라우터 ---------- */
function route(keep) {
  if (keep) { const y = scrollY; keepSide(() => draw()); window.scrollTo(0, y); return; }
  draw();
  window.scrollTo(0, 0);
}
function draw() {
  renderNav();
  const h = location.hash.replace(/^#\/?/, "");
  document.body.classList.toggle("demo", !LIVE);
  if (h === "coupon") viewCoupon();
  else if (h === "all") viewAll();
  else if (h === "people" && LV) LV.people();
  else if (E496 && (h === "496" || h.startsWith("496/"))) E496.view(h.slice(3));
  else if (h === "bingo") viewBingo();
  else if (h === "dugeun" || h === "dugeun/done") viewDugeun();
  else if (h === "shot") viewShot();
  else if (h.startsWith("shot/")) {
    viewShot();
    const id = h.slice(5);
    if (state.shots.some(x => x.id === id)) openShot(id);
    else { history.replaceState(null, "", "#/shot"); toast("없는 사진입니다. 지워진 것 같습니다", true); }
  }
  else if (h.startsWith("dugeun/")) {
    viewDugeun();
    const id = h.slice(7);
    if (state.items.some(i => i.id === id)) openItem(id);
    else { history.replaceState(null, "", dgHref()); toast("없는 물건입니다. 지워진 것 같습니다", true); }
  }
  else if (h === "gpx") viewGpx();
  else if (h.startsWith("gpx/")) {
    viewGpx();
    const id = h.slice(4);
    if (openGpxs().some(g => g.id === id)) openGpx(id);
    else { history.replaceState(null, "", "#/gpx"); toast("없는 GPX입니다. 지워진 것 같습니다", true); }
  }
  else if (h === "race") viewRace();
  else if (h.startsWith("race/")) {
    viewRace();
    const id = h.slice(5);
    if (state.races.some(r => r.id === id)) openRace(id);
    else history.replaceState(null, "", "#/race");
  }
  else if (h.startsWith("u/")) viewUser(h.slice(2));
  else if (h === "admin") viewAdmin();
  else viewHome();
}


/* ---------- 눈 ---------- */
(() => {
  const cv = document.getElementById("snow");
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, flakes = [], raf = 0, last = 0;
  // 2026-12-06(한국 시간) 하루는 눈 대신 우박
  const HAIL = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }) === "2026-12-06";
  const make = top => {
    const z = Math.random(); // 0 멀리, 1 가까이
    if (HAIL) return { x: Math.random() * w, y: top ? -10 - Math.random() * h * .5 : Math.random() * h, r: 2 + z * 3, v: 380 + z * 320, sway: 0, ph: 0, a: .5 + z * .5, bounce: 0 };
    return { x: Math.random() * w, y: top ? -8 : Math.random() * h, r: 1 + z * 2.6, v: 18 + z * 42, sway: 8 + Math.random() * 18, ph: Math.random() * 6.28, a: .35 + z * .55 };
  };
  const size = () => {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(HAIL ? 120 : 110, w * h / (HAIL ? 6500 : 9000)));
    flakes = Array.from({ length: n }, () => make(false));
    draw(0);
  };
  const draw = dt => {
    ctx.clearRect(0, 0, w, h);
    if (HAIL) {
      // 우박: 빠르게 떨어져 바닥에서 한두 번 튀고 사라진다
      const floor = h - 6;
      ctx.fillStyle = "#fff3dc"; // 눈과 같은 색, 납작하게
      for (const f of flakes) {
        f.v = Math.min(f.v + 900 * dt, 760 + f.r * 40); f.y += f.v * dt; f.x += (f.bounce ? f.vx : 0) * dt;
        if (f.y > floor && f.v > 0) {
          if (f.bounce >= 2) { Object.assign(f, make(true)); continue; }
          f.y = floor; f.v = -f.v * (.32 - f.bounce * .12); f.vx = (Math.random() - .5) * 120; f.bounce++;
        }
        ctx.globalAlpha = f.a * (f.bounce ? .7 : 1);
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
      }
      return;
    }
    ctx.fillStyle = "#fff3dc";
    for (const f of flakes) {
      f.y += f.v * dt; f.ph += dt * .9;
      if (f.y > h + 8) Object.assign(f, make(true));
      ctx.globalAlpha = f.a;
      ctx.beginPath(); ctx.arc(f.x + Math.sin(f.ph) * f.sway, f.y, f.r, 0, 6.2832); ctx.fill();
    }
  };
  const tick = t => { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; draw(dt); raf = requestAnimationFrame(tick); };
  const start = () => { if (!still && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  window.addEventListener("resize", size);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  size(); start();
})();
/* ---------- 첫 화면: 홈 화면 추가 안내 ---------- */
if (window.STBLV && window.STBAV) LV = window.STBLV({ $, esc, state, api, LIVE, toast, busy, nickOf, openLogin, route, updateBell, ago, logout, nav: renderNav, bingo: userBingo });
if (window.STB496) E496 = window.STB496({ $, esc, state, api, LIVE, toast, busy, shrink, nickOf, openLogin, route, refresh, kakao, confetti, shareBtn, by: p => (LV ? LV.by(p) : ""), assets: "../assets/" });
setTimeout(autoA2hs, 1200);
window.addEventListener("hashchange", () => { route(); refreshQuietly(); });
if (window.top !== window.self) { document.documentElement.hidden = true; throw new Error("framed"); }
(async () => {
  if (!LIVE) document.body.insertAdjacentHTML("afterbegin", `<p class="demo-bar">미리보기 모드. 올린 내용은 이 기기에만 저장됩니다.</p>`);
  if (await kakaoPopup()) return; // 카카오 로그인 팝업 창이면 여기서 끝
  kakaoReturn(); // 카카오에서 돌아왔으면 주소를 정리하고 확인을 시작한다
  if (loadCache()) { route(); refreshQuietly(); return; }
  skeleton(); renderNav();
  try { await refresh(); route(); }
  catch (e) { $("#app").innerHTML = `<p class="empty">빙고판을 불러오지 못했습니다. 새로고침해 주십시오.<br><small>${esc(e.message)}</small></p>`; }
})();
})();

/* ---------- 홈 가로 줄(영상, 사진첩): 마우스로 끌어서 넘기기 ---------- */
// 터치는 원래 넘어가므로 마우스만 처리한다. 끌었으면 그 끝의 클릭(영상 열기, 사진 이동)은 막는다.
(() => {
  let tr = null, x0 = 0, left0 = 0, moved = false;
  document.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const t = e.target.closest && e.target.closest(".films-track");
    if (!t) return;
    tr = t; x0 = e.clientX; left0 = t.scrollLeft; moved = false;
  });
  document.addEventListener("pointermove", e => {
    if (!tr) return;
    const dx = e.clientX - x0;
    if (!moved && Math.abs(dx) < 5) return;
    moved = true; tr.classList.add("dragging");
    tr.scrollLeft = left0 - dx;
  });
  const end = () => { if (!tr) return; const t = tr; tr = null; setTimeout(() => t.classList.remove("dragging"), 0); };
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", end);
  document.addEventListener("click", e => { if (moved && e.target.closest && e.target.closest(".films-track")) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  document.addEventListener("dragstart", e => { if (e.target.closest && e.target.closest(".films-track")) e.preventDefault(); });
})();
