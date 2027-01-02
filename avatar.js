/* 서트방 아바타 그림(1월 496 캐릭터와 같은 그림체). 모두 직접 그린 벡터다. level.js가 STBAV로 쓴다.
   값·레벨(p, lv)은 supabase/level.sql의 bingo_avatar_shop과 똑같이 맞출 것. */
window.STBAV = (function () {
"use strict";
const K = "#111", C = "#fff8ec", Y = "#ffd60a", R = "#ff4229", G = "#2eb877", P = "#ff8f8f", SK = "#8fd0f5", BR = "#d68945", GR = "#a9a79f", OR = "#ff9a1f", FO = "#14573f";
const st = (w = 10) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const pa = (d, f = "none", w = 10) => `<path d="${d}" fill="${f}" ${w ? st(w) : ""}/>`;
const ci = (x, y, r, f, w = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${w ? st(w) : ""}/>`;
const el = (x, y, a, b, f, w = 10) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${w ? st(w) : ""}/>`;
const limb = (d, f, w = 40) => `<path d="${d}" fill="none" ${st(w)}/><path d="${d}" fill="none" stroke="${f}" stroke-width="${w - 20}" stroke-linecap="round" stroke-linejoin="round"/>`;
const mir = s => s + `<g transform="translate(400 0) scale(-1 1)">${s}</g>`;
const ARM_L = "M158 292C122 330 62 322 46 262", ARM_R = "M242 292C286 296 322 330 318 372";
const LEG_L = "M172 396L164 486", LEG_R = "M228 396L236 486";
const TORSO = "M152 262Q200 246 248 262Q256 320 264 388Q200 410 136 388Q144 320 152 262Z";
const num = (t, f = K) => `<text x="200" y="368" text-anchor="middle" font-family="'Black Han Sans',sans-serif" font-size="78" fill="${f}" transform="skewX(-6) translate(38 0)">${t}</text>`;
const shoe = (top, sole, extra = "") => mir(pa("M184 468L184 508Q184 528 164 528L104 528Q78 528 80 506Q84 486 118 482L140 466Z", top) + pa("M82 510L184 510L184 512Q184 528 164 528L104 528Q82 528 82 510Z", sole, 8) + extra);
const ITEMS = [
  // 머리 (hat 좌표: 0,0이 이마 가운데 위, 폭 200)
  { id: "band", slot: "hat", n: "헤드밴드", p: 20, lv: 1, s: pa("M-98 18Q0 -16 98 18L94 46Q0 12 -94 46Z", R, 9) + pa("M-90 30Q0 -4 90 30", "none", 0) + pa("M-94 32L-122 20M-94 36L-126 46", "none", 10) },
  { id: "cap", slot: "hat", n: "러닝캡", p: 30, lv: 1, s: pa("M-92 34C-96 -40 -50 -74 0 -74C56 -74 92 -38 90 30Q0 0 -92 34Z", SK) + pa("M10 14Q92 2 150 34Q158 48 138 50Q70 30 6 40Z", C) + pa("M0 -74Q-16 -34 -14 8", "none", 6) + ci(0, -76, 8, K, 0) },
  { id: "bucket", slot: "hat", n: "벙거지", p: 40, lv: 2, s: pa("M-74 10L-58 -62Q0 -82 58 -62L74 10Z", Y) + pa("M-74 4Q0 -18 74 4L118 44Q0 12 -118 44Z", Y) + pa("M-68 -12Q0 -32 68 -12", "none", 7) },
  { id: "lamp", slot: "hat", n: "헤드램프", p: 60, lv: 4, s: pa("M-98 20Q0 -14 98 20L96 40Q0 8 -96 40Z", K, 6) + `<path d="M60 -4L140 -36L146 50L64 32Z" fill="${Y}" opacity=".55"/>` + pa("M14 -18L58 -14L60 34L16 30Z", GR, 8) + ci(40, 9, 13, Y, 7) },
  { id: "nutcap", slot: "hat", n: "잣밤 모자", p: 90, lv: 6, s: pa("M-96 30C-100 -40 -44 -66 0 -104C44 -66 100 -40 96 30Q0 -2 -96 30Z", "#8a4f22") + pa("M-96 30Q-72 -2 -48 18Q-24 -10 0 10Q24 -10 48 18Q72 -2 96 30L92 44Q0 10 -92 44Z", C, 8) + pa("M-40 -40Q-56 -22 -60 -6", "none", 6) },
  { id: "laurel", slot: "hat", n: "월계관", p: 200, lv: 15, s: pa("M-96 34Q0 -2 96 34", "none", 10) + [-88, -60, -32].map((x, i) => `<g transform="translate(${x} ${22 - i * 7}) rotate(${-38 + i * 9})">${el(0, -16, 10, 21, G, 7)}</g><g transform="translate(${-x} ${22 - i * 7}) rotate(${38 - i * 9})">${el(0, -16, 10, 21, G, 7)}</g>`).join("") + ci(0, 2, 10, Y, 7) },
  // 눈 (0,0이 두 눈 가운데)
  { id: "shade", slot: "eye", n: "선글라스", p: 40, lv: 2, s: pa("M-74 -24Q0 -38 70 -24Q76 26 34 28Q8 28 0 0Q-8 28 -38 28Q-80 26 -74 -24Z", K, 8) + pa("M-52 -10L-36 12M18 -10L34 12", "none", 0) + `<path d="M-54 -8L-40 12M-40 -10L-28 8M18 -8L32 12" stroke="${C}" stroke-width="6" stroke-linecap="round"/>` },
  { id: "goggle", slot: "eye", n: "미러 고글", p: 80, lv: 7, s: pa("M-86 -30Q0 -44 82 -30Q90 34 42 34Q12 34 0 16Q-12 34 -46 34Q-94 32 -86 -30Z", OR, 9) + `<path d="M-64 -14L-30 20M-44 -18L-20 6M28 -16L56 14" stroke="${Y}" stroke-width="9" stroke-linecap="round"/>` },
  // 옷
  { id: "basic", slot: "top", n: "흰 싱글렛", p: 0, lv: 1, s: pa(TORSO, C) },
  { id: "yel", slot: "top", n: "노란 싱글렛", p: 30, lv: 1, s: pa(TORSO, Y) + num("7") },
  { id: "red", slot: "top", n: "빨간 싱글렛", p: 30, lv: 1, s: pa(TORSO, R) + num("1") },
  { id: "crew", slot: "top", n: "서트방 티셔츠", p: 50, lv: 3, sleeve: FO, s: pa(TORSO, FO) + `<text x="200" y="346" text-anchor="middle" font-family="'Black Han Sans',sans-serif" font-size="38" fill="${C}">서트방</text>` },
  { id: "jacket", slot: "top", n: "바람막이", p: 90, lv: 5, sleeve: P, long: 1, s: pa(TORSO, P) + pa("M200 256L200 396", "none", 8) + pa("M142 346Q200 362 258 346", "none", 7) },
  { id: "tang", slot: "top", n: "감귤 우비", p: 120, lv: 8, sleeve: OR, long: 1, s: pa("M152 258Q200 244 248 258Q262 340 290 418Q200 444 110 418Q138 340 152 258Z", OR) + ci(200, 300, 7, K, 0) + ci(200, 334, 7, K, 0) + ci(200, 368, 7, K, 0) },
  // 조끼
  { id: "vest", slot: "vest", n: "트레일 조끼", p: 100, lv: 5, s: mir(pa("M152 262L180 256L186 392L138 388Q146 320 152 262Z", K, 8) + pa("M150 320L178 320L180 372L146 370Z", SK, 7)) + pa("M180 306L220 306", "none", 9) + pa("M182 300L176 262Q164 250 160 236", "none", 0) },
  // 하의는 기본 검정 쇼츠
  // 양말
  { id: "socks", slot: "sock", n: "무릎 양말", p: 20, lv: 1, s: `<path d="M168 440L164 486M232 440L236 486" stroke="${R}" stroke-width="20"/><path d="M158 450L178 451M222 451L242 450" stroke="${C}" stroke-width="7"/>` },
  // 신발
  { id: "white", slot: "shoe", n: "흰 운동화", p: 0, lv: 1, s: shoe(C, C) },
  { id: "slip", slot: "shoe", n: "삼선 슬리퍼", p: 20, lv: 1, slip: 1, s: mir(pa("M184 512L184 514Q184 528 164 528L100 528Q78 528 80 512Z", SK, 9) + pa("M108 512Q106 484 138 484Q160 486 164 512Z", SK, 9) + `<path d="M122 506L126 492M135 506L137 490M148 506L148 492" stroke="${C}" stroke-width="6" stroke-linecap="round"/>`) },
  { id: "trail", slot: "shoe", n: "트레일화", p: 70, lv: 3, s: shoe(G, K, pa("M120 484L134 500M136 474L150 492", "none", 6) + `<path d="M92 532L92 538M112 532L112 538M132 532L132 538M152 532L152 538M172 532L172 538" stroke="${K}" stroke-width="11"/>`) },
  { id: "carbon", slot: "shoe", n: "카본 레이싱화", p: 150, lv: 10, s: mir(pa("M184 462L184 506Q186 530 160 530L100 530Q66 528 76 500Q84 480 118 476L140 460Z", P) + pa("M74 506Q128 492 186 498Q188 530 160 530L100 530Q72 530 74 506Z", Y, 8) + pa("M84 520Q130 506 178 514", "none", 5)) },
  // 손목
  { id: "watch", slot: "wrist", n: "GPS 시계", p: 80, lv: 4, s: `<g transform="translate(66 294) rotate(-32)"><path d="M-24 0L24 0" stroke="${K}" stroke-width="18"/><rect x="-20" y="-19" width="40" height="38" rx="9" fill="${Y}" ${st(8)}/><path d="M0 -8L0 2L8 2" fill="none" ${st(5)}/></g>` },
  // 손에 든 것 (0,0이 오른손)
  { id: "water", slot: "hand", n: "물통", p: 20, lv: 1, s: pa("M-18 -56L18 -56L22 30L-22 30Z", SK, 9) + pa("M-12 -76L12 -76L12 -56L-12 -56Z", R, 8) + pa("M-18 -24L18 -24", "none", 6) },
  { id: "ramen", slot: "hand", n: "윗세오름 컵라면", p: 60, lv: 3, s: pa("M-34 -40L34 -40L24 24L-24 24Z", R, 9) + pa("M-38 -48Q0 -58 38 -48L36 -36Q0 -44 -36 -36Z", C, 8) + `<path d="M-14 -66Q-24 -80 -12 -92M12 -66Q2 -80 14 -94" fill="none" stroke="${C}" stroke-width="8" stroke-linecap="round"/><text x="0" y="6" text-anchor="middle" font-family="'Black Han Sans',sans-serif" font-size="26" fill="${C}">라면</text>` },
  { id: "flag", slot: "hand", n: "응원 깃발", p: 50, lv: 2, s: pa("M0 40L0 -150", "none", 12) + pa("M4 -150L84 -136L66 -112L84 -84L4 -84Z", Y, 9) + `<text x="36" y="-103" text-anchor="middle" font-family="'Black Han Sans',sans-serif" font-size="27">가자</text>` },
  { id: "poles", slot: "hand", n: "트레일 스틱", p: 90, lv: 6, s: `<path d="M-6 -40L22 150M12 -40L40 148" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="M-2 -10L21 140M16 -10L39 138" stroke="${Y}" stroke-width="5"/><path d="M-9 -50L-4 -18M9 -50L14 -18" stroke="${R}" stroke-width="13" stroke-linecap="round"/>` },
  // 목 (살 수 없고 이벤트로만 받음)
  { id: "medal", slot: "neck", n: "496 완주 메달", ev: "496", lv: 1, s: `<path d="M166 258L200 330L234 258" fill="none" stroke="${K}" stroke-width="20" stroke-linejoin="round"/><path d="M166 258L200 330L234 258" fill="none" stroke="${R}" stroke-width="9"/>` + ci(200, 342, 27, Y, 9) + `<text x="200" y="352" text-anchor="middle" font-family="'Black Han Sans',sans-serif" font-size="26">496</text>` },
  { id: "medal25", slot: "neck", n: "올빙고 메달", ev: "bingo12", lv: 1, s: `<path d="M166 258L200 330L234 258" fill="none" stroke="${K}" stroke-width="20" stroke-linejoin="round"/><path d="M166 258L200 330L234 258" fill="none" stroke="${G}" stroke-width="9"/>` + ci(200, 342, 27, C, 9) + [-9, 0, 9].map(x => [-9, 0, 9].map(y => ci(200 + x, 342 + y, 3.4, R, 0)).join("")).join("") },
  // 배경
  { id: "track", slot: "bg", n: "운동장 트랙", p: 0, lv: 1 },
  { id: "oreum", slot: "bg", n: "억새 오름", p: 60, lv: 2 },
  { id: "snow", slot: "bg", n: "눈 온 백록담", p: 120, lv: 5 },
  { id: "sea", slot: "bg", n: "밤바다", p: 100, lv: 4 },
];
const BY = Object.fromEntries(ITEMS.map(i => [i.id, i]));
function avatar(id, w = {}, box = "-20 -50 440 600") {
  const h = HEADS[id], F = h.f, it = s => BY[w[s]], g = s => (it(s) ? it(s).s || "" : ""), top = it("top") || BY.basic, sh = it("shoe") || BY.white;
  const arm = d => limb(d, top.long ? top.sleeve : F), at = (x, y, k, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
  const slv = top.sleeve && !top.long ? limb("M158 292Q138 312 122 312", top.sleeve, 46) + limb("M242 292Q264 294 280 304", top.sleeve, 46) : "";
  return `<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  ${limb(LEG_L, F)}${limb(LEG_R, F)}${g("sock")}${sh.slip ? mir(pa("M182 478L182 506Q182 514 166 514L112 514Q88 512 92 498Q98 484 128 484L146 474Z", F)) : ""}${sh.s}
  ${pa("M138 380L262 380L268 432L210 436L200 420L190 436L132 432Z", K)}
  ${arm(ARM_L)}${arm(ARM_R)}${slv}${top.s}${g("vest")}${g("neck")}
  ${g("wrist")}${ci(44, 240, 25, F)}${pa("M62 232Q76 222 74 212", "none", 0)}
  ${w.hand ? at(318, 384, 1, g("hand")) : ""}${ci(318, 388, 25, F)}${pa("M304 380Q312 372 322 376", "none", 7)}
  <g transform="translate(${h.x} ${h.y}) scale(${h.s})">${h.svg}</g>
  ${w.eye ? at(h.ex, h.ey, h.es, g("eye"), h.er || 0) : ""}${w.hat ? at(h.hx, h.hy, h.hs, g("hat"), h.hr || 0) : ""}</svg>`;
}
let eid = 0;
const eye = (x, y, a = 21, b = 31, o = .34) => { const c = "ec" + eid++; return `<clipPath id="${c}"><ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}"/></clipPath>${el(x, y, a, b, C, 9)}<g clip-path="url(#${c})"><ellipse cx="${x + a * o}" cy="${y + 4}" rx="${a * .58}" ry="${b * .66}" fill="${K}"/><path d="M${x + a * o} ${y + 2}L${x + a * 1.2} ${y - b * .62}L${x + a * 1.2} ${y - b * .05}Z" fill="${C}"/></g>`; };
const mouth = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${pa("M-34 -6Q0 12 34 -8Q30 36 2 38Q-26 36 -34 -6Z", K, 8)}<path d="M-16 24Q0 8 18 22Q12 33 1 33Q-10 33 -16 24Z" fill="${R}"/>${pa("M-42 -12Q-38 -4 -32 -4M42 -14Q38 -6 32 -6", "none", 8)}</g>`;
const H = (n, f, d, svg, a) => ({ n, f, d, svg, x: 0, y: 0, s: 1, hr: 0, ...a });
const HEADS = {
  deer: H("노루", BR, "겁이 많아 출발이 제일 빠름",
    pa("M142 66C120 50 104 30 110 8C114 -8 130 -4 130 10C132 18 138 24 144 26C138 8 146 -10 158 -4C168 2 162 18 166 30C172 46 168 58 166 68Z", BR) + pa("M226 62C226 46 232 34 240 24C236 6 248 -4 258 4C264 10 258 18 260 20C270 8 276 -18 292 -14C306 -6 292 20 280 34C268 48 258 54 254 70Z", BR) +
    pa("M112 126C72 122 40 96 40 60C42 44 62 50 78 56C104 64 124 78 134 92Z", BR) + pa("M96 158C90 96 130 56 196 56C258 56 290 92 296 138C326 146 332 176 318 190C322 236 268 268 204 266C138 264 100 222 96 158Z", BR) +
    pa("M170 262C160 220 186 196 222 196C236 176 270 164 316 188C322 236 270 268 204 266Q182 266 170 262Z", C, 0) + pa("M96 158C90 96 130 56 196 56C258 56 290 92 296 138C326 146 332 176 318 190C322 236 268 268 204 266C138 264 100 222 96 158Z") +
    eye(252, 134, 20, 33) + eye(190, 140, 25, 37) + pa("M282 150C300 138 330 144 332 162C330 180 300 184 288 172C280 166 276 156 282 150Z", K, 6) + mouth(256, 214, .9), { hx: 196, hy: 82, hs: .92, ex: 222, ey: 138, es: .88 }),
  boar: H("멧돼지", BR, "내리막에서 못 멈춤",
    pa("M128 84C112 56 110 38 130 30Q146 34 156 48Q158 12 178 6Q196 16 204 42Q214 4 234 4Q250 22 250 64Z", BR) + pa("M98 118C66 104 64 66 88 62C114 60 132 78 138 96Z", BR) + pa("M88 84Q100 90 108 100", "none", 8) +
    pa("M96 166L82 156L98 138C102 88 144 54 202 54C258 54 290 92 296 142C306 222 262 268 192 266C156 266 128 254 112 236L92 238L102 212L82 208L98 190Z", BR) + pa("M116 176L130 166M118 216L138 196M166 92L180 96M236 82L240 84", "none", 10) +
    eye(252, 126, 19, 28) + eye(200, 132, 23, 32) + pa("M166 176C146 176 146 208 170 210", "none", 9) + pa("M222 172C232 144 276 130 312 150L322 214C290 236 240 226 222 200Z", BR) + el(304, 184, 37, 34, P) + el(292, 184, 7, 12, K, 0) + el(318, 182, 7, 12, K, 0) + pa("M196 160C212 156 216 182 236 206C240 232 206 242 192 218C184 200 186 172 196 160Z", C) + pa("M234 238Q258 246 282 232", "none", 9), { hx: 196, hy: 74, hs: .94, ex: 224, ey: 128, es: .8 }),
  dog: H("강아지", Y, "물 주는 사람을 따라감",
    pa("M232 62C232 22 262 -6 292 4C326 18 322 66 290 78Z", K, 6) + pa("M110 168C92 92 134 52 196 52C260 52 292 92 292 146C300 220 254 250 190 250C140 250 116 218 110 168Z", Y) + pa("M118 96C84 100 76 150 88 186C100 204 122 196 124 176C130 148 134 120 118 96Z", K, 6) +
    pa("M196 152C178 132 128 146 126 200C126 244 164 268 220 266C284 266 326 236 322 186C318 146 274 138 258 154Z", C) + eye(250, 118, 20, 34) + eye(192, 122, 24, 37) + pa("M206 150C218 140 244 140 254 150C254 170 242 182 230 182C218 182 206 168 206 150Z", K, 6) + pa("M230 182L230 198M172 204C188 216 214 216 230 198C246 214 270 212 284 200", "none", 10) + pa("M206 212C208 232 218 244 230 244C244 242 252 230 252 210Q240 212 230 200Q220 212 206 212Z", R, 8), { hx: 196, hy: 74, hs: .94, ex: 222, ey: 120, es: .86 }),
  cat: H("고양이", C, "뛰고 싶을 때만 뜀",
    pa("M104 110L100 24Q134 30 166 62ZM226 56Q254 22 290 18L296 110Z", C) + pa("M118 84L116 48L140 66ZM276 82L276 44L254 62Z", P, 6) + pa("M88 158C82 92 130 52 200 52C270 52 318 92 312 158C312 226 268 264 200 264C132 264 88 226 88 158Z", C) +
    eye(240, 140) + eye(180, 142) + pa("M198 178L224 178L211 192Z", K, 6) + mouth(211, 212, .8) + pa("M72 168L128 180M78 212L130 204M330 164L286 178M328 208L284 204", "none", 9), { hx: 200, hy: 72, hs: 1, ex: 212, ey: 142, es: .84 }),
  pony: H("조랑말", "#a9642f", "업힐은 걷는 게 아니라 타는 것",
    pa("M112 84Q92 36 116 14Q142 30 148 66Z", "#a9642f") + pa("M226 58Q236 18 262 10Q274 44 254 82Z", "#a9642f") +
    pa("M96 150C88 82 130 46 184 46C244 46 272 88 274 130C300 148 318 176 306 212C294 254 236 268 184 262C124 260 98 214 96 150Z", "#a9642f") +
    pa("M170 196C178 156 270 148 300 178C322 212 288 258 232 262C184 264 160 236 170 196Z", C) + eye(232, 118) + eye(178, 122) +
    pa("M254 186L262 194M288 186L282 194", "none", 11) + mouth(240, 220, .95) +
    pa("M150 30C186 14 224 32 226 62C232 92 212 100 214 122C196 116 192 104 190 96C188 118 172 138 156 148C158 132 152 122 146 116C138 140 124 150 108 158C84 120 92 52 150 30Z", K, 6), { hx: 178, hy: 50, hs: .86, hr: 2, ex: 208, ey: 120, es: .8 }),
  dolphin: H("돌고래", SK, "바람 불면 바다로 출근",
    pa("M130 60Q96 20 62 34Q92 62 92 104Z", SK) + pa("M84 150C80 84 130 36 196 40C250 42 278 78 280 124C310 126 350 138 356 164C360 190 318 196 288 196C282 240 236 266 180 262C118 258 86 212 84 150Z", SK) +
    pa("M288 196C282 240 236 266 180 262C140 258 116 238 112 214C150 226 176 200 214 186C258 174 320 186 352 176C346 192 314 196 288 196Z", C, 8) +
    eye(236, 116) + eye(180, 122) + pa("M214 190C250 176 320 184 350 172", "none", 9) + pa("M206 196Q206 182 198 176", "none", 9) + `<path d="M186 38Q178 14 190 2M196 38Q206 18 220 14" stroke="${C}" stroke-width="9" stroke-linecap="round" fill="none"/>`, { hx: 186, hy: 52, hs: .92, hr: 2, ex: 210, ey: 118, es: .82 }),
  dol: H("돌하르방", GR, "표정은 늘 여유, 심박은 180",
    pa("M92 124C76 244 128 266 200 264C272 266 324 244 308 124Z", GR) + pa("M96 104C92 40 140 6 200 6C260 6 308 40 304 104Z", GR) + pa("M76 104Q200 78 324 104Q334 130 318 136Q200 112 82 136Q66 130 76 104Z", GR) +
    ci(150, 166, 29, C, 9) + ci(250, 166, 29, C, 9) + ci(157, 168, 13, K, 0) + ci(243, 168, 13, K, 0) +
    pa("M184 146Q200 138 216 146L232 204Q232 220 200 220Q168 220 168 204Z", GR, 9) + pa("M170 240Q200 250 232 238", "none", 9) +
    [[126, 62, 6], [158, 36, 5], [238, 50, 7], [272, 76, 4], [112, 200, 5], [288, 204, 6], [276, 226, 4], [196, 76, 4]].map(a => ci(...a, K, 0)).join(""), { hx: 200, hy: 72, hs: 1.02, ex: 200, ey: 164, es: 1 }),
  halla: H("한라봉", OR, "보급 담당, 본인이 보급",
    pa("M170 62C164 26 180 10 204 10C232 10 242 30 234 62Z", OR) + pa("M84 160C80 92 130 54 200 54C270 54 320 92 316 160C316 228 264 266 200 266C136 266 86 228 84 160Z", OR) +
    pa("M212 14C232 -18 278 -20 300 2C276 26 238 32 212 14Z", G, 9) + pa("M220 12Q250 4 274 4", "none", 6) + eye(238, 142) + eye(182, 144) + mouth(216, 202, 1.1) + ci(138, 196, 14, R, 0) + ci(284, 192, 12, R, 0) +
    [[118, 130, 4], [132, 104, 4], [160, 84, 4], [112, 158, 4], [158, 236, 4], [180, 248, 4]].map(a => ci(...a, K, 0)).join(""), { hx: 200, hy: 76, hs: .98, ex: 214, ey: 144, es: .85 }),
  crow: H("까마귀", "#3a3b48", "윗세오름 컵라면 상습범",
    pa("M150 60Q132 18 156 8Q164 28 176 36Q176 12 198 4Q202 26 218 50Z", "#3a3b48") + pa("M86 156C82 90 130 46 194 46C260 46 292 92 290 152C290 222 246 264 186 264C124 262 88 218 86 156Z", "#3a3b48") +
    pa("M150 130C152 88 196 84 214 106C230 82 274 92 272 130C272 164 230 172 212 158C190 174 150 166 150 130Z", C, 8) +
    `<ellipse cx="196" cy="132" rx="12" ry="21" fill="${K}"/><ellipse cx="246" cy="130" rx="12" ry="21" fill="${K}"/><path d="M196 130L212 112L212 130ZM246 128L262 110L262 128Z" fill="${C}"/><path d="M168 104L202 112M268 100L236 110" stroke="${K}" stroke-width="10" stroke-linecap="round"/>` +
    pa("M176 176C206 148 300 150 348 190C318 206 290 208 262 206C262 228 220 238 196 218C178 212 168 192 176 176Z", Y) + pa("M186 196C214 208 240 208 264 206", "none", 8) +
    `<path d="M284 206C276 226 298 236 288 256C282 268 292 276 290 288" stroke="${K}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M284 206C276 226 298 236 288 256C282 268 292 276 290 288" stroke="#ffe9a8" stroke-width="7" fill="none" stroke-linecap="round"/>`, { hx: 190, hy: 62, hs: .95, ex: 220, ey: 130, es: .8 }),
  conch: H("뿔소라", "#f3c9a0", "집을 지고 뛰는 울트라 러너",
    pa("M92 64L52 22L112 24ZM200 36L240 -18L232 50Z", "#7d8f88") + pa("M100 60C92 18 118 -14 150 -16C186 -18 214 14 212 60Z", "#7d8f88") + pa("M122 22C130 2 158 0 170 12C178 24 164 34 154 28", "none", 8) +
    pa("M70 150L4 100L96 92ZM292 92L366 62L322 150Z", "#7d8f88") + pa("M72 176C56 104 104 48 170 44C256 36 328 84 322 166C320 232 264 268 192 266C126 264 82 232 72 176Z", "#7d8f88") +
    pa("M92 124C122 76 196 64 262 90M84 158C92 132 110 116 132 108", "none", 9) +
    pa("M124 190C122 138 174 112 230 114C288 118 312 154 304 196C296 244 244 264 194 262C152 260 126 232 124 190Z", "#f3c9a0") + eye(246, 164) + eye(194, 168) + mouth(222, 220, .9) + ci(156, 208, 11, P, 0) + ci(284, 206, 10, P, 0), { hx: 196, hy: 76, hs: .98, hr: 4, ex: 222, ey: 166, es: .8 }),
  octo: H("문어", R, "신발이 네 켤레 필요하지만 참는 중",
    pa("M92 148C72 62 126 10 202 10C278 10 328 62 308 148C304 176 318 196 322 224C324 250 296 262 280 246C268 268 238 272 224 254C210 272 184 272 172 254C156 272 128 268 120 246C102 262 76 250 80 224C84 196 96 176 92 148Z", R) +
    eye(240, 124, 24, 34) + eye(174, 126, 24, 34) + pa("M196 196C206 180 238 180 246 196C262 198 264 224 246 226C230 232 204 230 196 222C184 218 184 200 196 196Z", "#ff8f6b", 9) + el(232, 209, 9, 11, K, 0) +
    pa("M150 76L192 88M268 72L230 86", "none", 10) + [[134, 54, 9], [160, 34, 6], [118, 84, 5]].map(a => ci(...a, "#ff8f6b", 0)).join(""), { hx: 202, hy: 60, hs: 1.04, ex: 206, ey: 126, es: .9 }),
  nut: H("잣밤", "#9a5a28", "서트방의 돈. 본인은 모름",
    pa("M200 2C214 30 262 50 296 96C324 138 314 214 268 246C230 268 170 268 132 246C86 214 76 138 104 96C138 50 186 30 200 2Z", "#9a5a28") +
    pa("M92 196Q112 180 132 198Q154 180 176 198Q200 180 224 198Q246 180 268 198Q288 180 308 196C302 250 250 270 200 268C150 270 98 250 92 196Z", C, 9) +
    `<path d="M152 130Q170 146 188 130M220 130Q238 146 256 130" fill="none" ${st(11)}/>` + mouth(206, 164, .72) + ci(136, 160, 12, P, 0) + ci(272, 160, 12, P, 0) + pa("M128 92Q146 66 168 54", "none", 7), { hx: 200, hy: 74, hs: .96, ex: 204, ey: 134, es: .84 }),
};

// 캐릭터가 열리는 레벨
Object.entries({ deer: 1, boar: 1, dog: 1, cat: 1, pony: 1, halla: 1, crow: 3, dolphin: 5, octo: 7, conch: 10, dol: 15, nut: 20 }).forEach(([k, lv]) => (HEADS[k].lv = lv));
const nut='<svg viewBox="0 0 40 44"><path d="M20 3C23 9 36 15 36 28C36 38 28 41 20 41C12 41 4 38 4 28C4 15 17 9 20 3Z" fill="#9a5a28" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M6 30Q13 25 20 30Q27 25 34 30Q33 39 20 39Q7 39 6 30Z" fill="#fff8ec"/></svg>';
const scene=(b,h=300)=>{const t={
track:`<rect width="360" height="${h}" fill="${SK}"/><path d="M0 ${h*.62}H360V${h}H0Z" fill="${R}" ${st(4)}/><path d="M0 ${h*.72}H360M0 ${h*.86}H360" stroke="${C}" stroke-width="5"/>`,
oreum:`<rect width="360" height="${h}" fill="#ffc98a"/><path d="M-10 ${h*.7}Q90 ${h*.2} 190 ${h*.62}Q280 ${h*.3} 380 ${h*.7}V${h+9}H-10Z" fill="${G}" ${st(5)}/><path d="M-10 ${h*.78}Q180 ${h*.68} 370 ${h*.78}V${h+9}H-10Z" fill="${Y}" ${st(5)}/>`+[20,56,300,334].map(x=>`<path d="M${x} ${h*.95}Q${x} ${h*.7} ${x+12} ${h*.6}" stroke="${K}" stroke-width="4" fill="none"/><ellipse cx="${x+15}" cy="${h*.57}" rx="7" ry="17" fill="${C}" ${st(4)} transform="rotate(20 ${x+15} ${h*.57})"/>`).join(''),
snow:`<rect width="360" height="${h}" fill="#4a86b8"/><path d="M-10 ${h*.8}L110 ${h*.28}Q180 ${h*.42} 250 ${h*.28}L370 ${h*.8}V${h+9}H-10Z" fill="${FO}" ${st(5)}/><path d="M70 ${h*.45}L110 ${h*.28}Q180 ${h*.42} 250 ${h*.28}L290 ${h*.45}L262 ${h*.42}L236 ${h*.53}L206 ${h*.44}L176 ${h*.56}L146 ${h*.45}L112 ${h*.53}Z" fill="${C}" ${st(4)}/><path d="M-10 ${h*.8}Q180 ${h*.72} 370 ${h*.8}V${h+9}H-10Z" fill="${C}" ${st(5)}/>`+[[40,40],[90,80],[180,30],[300,50],[330,110],[24,130]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="${C}"/>`).join(''),
sea:`<rect width="360" height="${h}" fill="#1d2c5e"/><circle cx="290" cy="${h*.2}" r="26" fill="${Y}" ${st(4)}/><path d="M0 ${h*.55}H360V${h}H0Z" fill="#2f6fa8" ${st(4)}/><path d="M30 ${h*.64}q14 -9 28 0t28 0M210 ${h*.68}q14 -9 28 0t28 0" stroke="${C}" stroke-width="4" fill="none"/>`+[70,130,200].map(x=>`<circle cx="${x}" cy="${h*.53}" r="6" fill="${C}" ${st(3)}/>`).join('')+`<path d="M0 ${h*.8}H360V${h}H0Z" fill="${GR}" ${st(4)}/>`};return t[b]||t.track};
const inner=(id,w,x,y,wd,c='')=>avatar(id,w).replace('<svg ',`<svg class="${c}" x="${x}" y="${y}" width="${wd}" height="${wd*600/440}" `);
// 이벤트 기념품: 참여하면 방에 놓이고, 완주하면 금색이 된다. 좌표는 바닥 가운데가 0,0. at = 방 안 자리
const STAR = "M0 -11L3.2 -4.2L10.5 -3.4L5 1.6L6.6 9L0 5.2L-6.6 9L-5 1.6L-10.5 -3.4L-3.2 -4.2Z";
const star = (x, y, k = 1) => `<path d="${STAR}" transform="translate(${x} ${y}) scale(${k})" fill="${R}" ${st(3)}/>`;
const GIFTS = [
  { id: "bingo12", n: "12월 빙고 스노볼", who: "12월 빙고 참여자만", at: [293, 174], s: g => `<circle cx="0" cy="-32" r="21" fill="${SK}" ${st(4)}/><path d="M-20 -25Q-8 -44 0 -42T20 -25Q14 -12 0 -12T-20 -25Z" fill="${G}" ${st(3)}/><path d="M-9 -38Q-3 -44 0 -42T10 -37L5 -33L0 -37L-5 -33Z" fill="${C}"/><g fill="${C}"><circle cx="-11" cy="-43" r="2.2"/><circle cx="4" cy="-48" r="2.2"/><circle cx="13" cy="-40" r="2.2"/><circle cx="-4" cy="-22" r="2.2"/><circle cx="9" cy="-24" r="2.2"/></g><path d="M-17 -14H17L21 0H-21Z" fill="${g ? Y : R}" ${st(4)}/>${g ? star(0, -56, .9) : ""}` },
  { id: "496", n: "496 번호표 액자", who: "1월 496 참여자만", at: [316, 67], s: g => `<rect x="-26" y="-42" width="52" height="42" rx="3" fill="${g ? Y : "#b9733a"}" ${st(4)}/><rect x="-18" y="-34" width="36" height="26" fill="${C}" ${st(3)}/><text x="0" y="-15" text-anchor="middle" font-family="'Black Han Sans'" font-size="16" fill="#b32410">496</text>${g ? star(23, -40, .95) : ""}` },
  { id: "bingo27", n: "나비 유리돔", who: "2~4월 빙고 참여자만", at: [335, 174], s: g => `<path d="M-15 -10V-34A15 17 0 0 1 15 -34V-10Z" fill="${C}" ${st(4)}/><path d="M0 -26C-14 -42 -15 -24 -3 -24C-13 -20 -8 -12 0 -21C8 -12 13 -20 3 -24C15 -24 14 -42 0 -26Z" fill="${OR}" ${st(2.5)}/><path d="M0 -30V-18" ${st(3)}/><path d="M-18 -10H18V0H-18Z" fill="${g ? Y : GR}" ${st(4)}/>${g ? star(0, -54, .85) : ""}` },
];
const gifts = g => GIFTS.filter(x => g[x.id]).map(x => `<g class="lv-gift" data-gift="${x.id}" transform="translate(${x.at})">${x.s(g[x.id] > 1)}</g>`).join("");
const gift = (x, gold) => `<svg class="it" viewBox="-36 -72 72 78" aria-hidden="true">${x.s(gold)}</svg>`;
const room=(id,w,g={})=>`<svg viewBox="0 0 360 330"><rect width="360" height="330" fill="#ffc98a"/><path d="M0 236H360V330H0Z" fill="#b9733a" ${st(5)}/><path d="M0 268H360M0 300H360M70 236V268M210 236V268M130 268V300M290 268V300M60 300V330M220 300V330" stroke="${K}" stroke-width="3"/>
<svg x="18" y="24" width="124" height="104" viewBox="0 0 360 302" preserveAspectRatio="xMidYMid slice">${scene(w.bg)}</svg><rect x="18" y="24" width="124" height="104" rx="6" fill="none" ${st(6)}/><path d="M80 24V128M18 76H142" stroke="${K}" stroke-width="5"/><path d="M10 132H150" ${st(8)}/>
<path d="M246 70H348" ${st(8)}/><path d="M258 66V44H282V66Z" fill="${Y}" ${st(4)}/><path d="M264 44Q270 30 276 44" fill="none" ${st(4)}/>
<path d="M268 176H350V262H268Z" fill="${G}" ${st(5)}/><path d="M268 218H350" ${st(5)}/><path d="M278 212v-12h12l12 8v4zM312 212v-12h12l12 8v4z" fill="${C}" ${st(3)}/><path d="M278 256v-12h12l12 8v4z" fill="${R}" ${st(3)}/>
<path d="M50 206V176" ${st(7)}/><circle cx="50" cy="164" r="27" fill="${G}" ${st(5)}/><circle cx="40" cy="156" r="7" fill="${OR}" ${st(3)}/><circle cx="60" cy="160" r="7" fill="${OR}" ${st(3)}/><circle cx="48" cy="176" r="7" fill="${OR}" ${st(3)}/><path d="M28 206H72L66 244H34Z" fill="${R}" ${st(5)}/><ellipse cx="180" cy="300" rx="120" ry="22" fill="${SK}" ${st(5)}/>${gifts(g)}${inner(id,w,92,72,172,'lv-av')}</svg>`;
const VIEW = { hat: "-160 -115 330 180", eye: "-105 -60 210 120", top: "95 235 210 210", vest: "115 240 170 170", shoe: "60 445 280 110", sock: "140 425 120 75", wrist: "20 250 92 88", neck: "140 240 120 145" };
const HAND = { water: "-60 -90 120 135", ramen: "-60 -105 120 140", flag: "-30 -165 140 220", poles: "-60 -70 150 240" };
const item = i => i.slot === "bg" ? `<svg class="it" viewBox="0 0 360 302" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scene(i.id)}</svg>` : `<svg class="it" viewBox="${i.slot === "hand" ? HAND[i.id] : VIEW[i.slot]}" aria-hidden="true">${i.s}</svg>`;
const face = (ch, w = {}) => avatar(ch, { hat: w.hat, eye: w.eye, top: w.top }, "45 -25 310 310");
return { ITEMS, HEADS, BY, GIFTS, avatar, room, item, gift, face, nut };
})();
