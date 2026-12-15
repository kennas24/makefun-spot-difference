// scenes.js — the four hand-drawn picture pairs of Lantern Twins.
// Every scene is drawn twice from the same code: once plain, once with the
// level's differences switched on. Nothing is loaded; all art is vector
// shapes painted on the canvas, so both panels always match except for
// the deliberate differences listed in LEVELS.

export const PANEL_W = 580;
export const PANEL_H = 470;

export const LEVELS = [
  {
    name: 'Lantern Market', place: 'Level 1 · warm-up', par: 90,
    diffs: [
      { id: 'moon',    x: 498, y: 60,  r: 36, label: 'the moon changed shape' },
      { id: 'lantern', x: 208, y: 116, r: 30, label: 'one lantern changed colour' },
      { id: 'sign',    x: 94,  y: 208, r: 30, label: 'the shop sign symbol' },
      { id: 'window',  x: 432, y: 178, r: 28, label: 'a window went dark' },
      { id: 'awning',  x: 332, y: 242, r: 34, label: 'a stripe left the awning' },
      { id: 'apples',  x: 150, y: 404, r: 34, label: 'an apple is missing' },
      { id: 'cat',     x: 458, y: 398, r: 34, label: "the cat's collar" },
    ],
  },
  {
    name: 'Harbour at Dawn', place: 'Level 2 · a little sharper', par: 120,
    diffs: [
      { id: 'gull',    x: 118, y: 84,  r: 30, label: 'a gull flew away' },
      { id: 'cloud',   x: 398, y: 70,  r: 36, label: 'the cloud grew a bump' },
      { id: 'flag',    x: 300, y: 150, r: 28, label: "the boat's flag" },
      { id: 'sail',    x: 292, y: 238, r: 38, label: 'a stripe left the sail' },
      { id: 'lighthouse', x: 508, y: 232, r: 34, label: 'the lighthouse band' },
      { id: 'sign',    x: 86,  y: 300, r: 30, label: 'the fish sign lost an eye' },
      { id: 'buoy',    x: 452, y: 386, r: 30, label: 'the buoy changed colour' },
      { id: 'barrel',  x: 168, y: 408, r: 32, label: 'a barrel band vanished' },
    ],
  },
  {
    name: 'Tea Garden', place: 'Level 3 · quiet and tricky', par: 150,
    diffs: [
      { id: 'blossom', x: 112, y: 92,  r: 36, label: 'blossom turned white' },
      { id: 'umbrella', x: 448, y: 128, r: 38, label: 'a dot left the umbrella' },
      { id: 'bamboo',  x: 532, y: 210, r: 30, label: 'a bamboo leaf is gone' },
      { id: 'lantern', x: 84,  y: 286, r: 30, label: 'the stone lantern lit up' },
      { id: 'bridge',  x: 292, y: 322, r: 36, label: 'a bridge plank changed' },
      { id: 'koi',     x: 188, y: 404, r: 34, label: 'the koi changed colour' },
      { id: 'frog',    x: 398, y: 416, r: 30, label: 'the frog hopped off' },
      { id: 'cup',     x: 322, y: 420, r: 28, label: 'a tea cup changed colour' },
      { id: 'fence',   x: 498, y: 330, r: 30, label: 'a fence post grew' },
    ],
  },
  {
    name: 'Snowy Village', place: 'Level 4 · the keen-eye round', par: 180,
    diffs: [
      { id: 'star',    x: 96,  y: 150, r: 28, label: 'the tree star changed colour' },
      { id: 'smoke',   x: 398, y: 84,  r: 32, label: 'a smoke puff drifted away' },
      { id: 'icicle',  x: 292, y: 176, r: 28, label: 'an icicle melted' },
      { id: 'wreath',  x: 356, y: 268, r: 30, label: "the wreath's bow" },
      { id: 'curtain', x: 452, y: 240, r: 30, label: 'the curtain moved' },
      { id: 'ornament', x: 128, y: 268, r: 28, label: 'an ornament changed colour' },
      { id: 'nose',    x: 196, y: 348, r: 30, label: "the snowman's nose" },
      { id: 'sled',    x: 318, y: 416, r: 34, label: 'the sled changed colour' },
      { id: 'mailbox', x: 502, y: 382, r: 30, label: 'the mailbox flag dropped' },
      { id: 'prints',  x: 428, y: 430, r: 32, label: 'a footprint filled with snow' },
    ],
  },
];

// ---- tiny drawing helpers -------------------------------------------------

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, w = 3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function sky(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
function stars(ctx, seed, n, colour = 'rgba(255,244,200,.85)') {
  const rnd = seeded(seed);
  for (let i = 0; i < n; i++) circ(ctx, rnd() * PANEL_W, rnd() * 190, 1 + rnd() * 1.8, colour);
}
function lantern(ctx, x, y, colour, r = 17) {
  line(ctx, x, y - r - 12, x, y - r + 2, '#2b2135', 2);
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = colour; ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,20,.45)'; ctx.lineWidth = 1.6;
  for (const k of [-0.45, 0, 0.45]) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(r * 0.82 * k) + 2, r, 0, 0, Math.PI * 2); ctx.stroke();
  }
  rr(ctx, x - 6, y - r - 4, 12, 6, 2); ctx.fillStyle = '#7a4a21'; ctx.fill();
  line(ctx, x, y + r, x, y + r + 11, '#e8b64c', 3);
}

// ---- Level 1: Lantern Market ----------------------------------------------

function drawMarket(ctx, v) {
  sky(ctx, '#1d1b4b', '#4a2a63');
  stars(ctx, 11, 70);
  // moon: full disc, or a crescent in the twin
  circ(ctx, 498, 60, 30, '#f7e7b4');
  if (v) circ(ctx, 512, 50, 26, '#26205a');
  circ(ctx, 486, 50, 5, 'rgba(210,180,110,.5)');
  // rooftops
  poly(ctx, [[0, 210], [90, 150], [190, 210]], '#2c2350');
  poly(ctx, [[360, 205], [470, 138], [580, 205]], '#2c2350');
  ctx.fillStyle = '#382a5e'; ctx.fillRect(30, 205, 150, 150); ctx.fillRect(392, 200, 160, 155);
  // windows (one goes dark in the twin)
  const win = (x, y, lit) => { rr(ctx, x, y, 34, 44, 4); ctx.fillStyle = lit ? '#ffd97a' : '#241d45'; ctx.fill(); line(ctx, x + 17, y, x + 17, y + 44, '#382a5e', 3); };
  win(58, 232, true); win(118, 232, true); win(415, 156, !v); win(482, 232, true); win(415, 262, true);
  // shop sign: star, or a ring in the twin
  rr(ctx, 64, 178, 60, 60, 8); ctx.fillStyle = '#8c3b2e'; ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3; ctx.stroke();
  if (v) { ctx.beginPath(); ctx.arc(94, 208, 15, 0, Math.PI * 2); ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 6; ctx.stroke(); }
  else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? 8 : 18;
      const px = 94 + Math.cos(a) * rad, py = 208 + Math.sin(a) * rad;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = '#ffe9a8'; ctx.fill();
  }
  // lantern strings
  for (const [x0, y0, x1, y1] of [[10, 66, 330, 96], [250, 60, 575, 92]]) {
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 46, x1, y1);
    ctx.strokeStyle = '#191233'; ctx.lineWidth = 2.5; ctx.stroke();
  }
  const cols = ['#e4572e', '#f2a03d', '#d94f70', '#f2a03d', '#e4572e', '#57a773', '#f2a03d', '#d94f70'];
  const spots = [[52, 96], [128, 112], [208, 116], [288, 108], [338, 92], [398, 106], [458, 112], [532, 100]];
  spots.forEach(([x, y], i) => lantern(ctx, x, y, i === 2 && v ? '#3d8bfd' : cols[i]));
  // market stall with striped awning (one stripe missing in the twin)
  ctx.fillStyle = '#5d3a24'; ctx.fillRect(238, 300, 190, 96);
  line(ctx, 248, 252, 248, 396, '#4a2c18', 8); line(ctx, 418, 252, 418, 396, '#4a2c18', 8);
  for (let i = 0; i < 6; i++) {
    const x = 232 + i * 34;
    const stripe = i % 2 ? '#f4ead5' : '#c94f4f';
    ctx.fillStyle = v && i === 3 ? '#f4ead5' : stripe;
    poly(ctx, [[x, 252], [x + 34, 252], [x + 40, 226], [x + 6, 226]], ctx.fillStyle);
    circ(ctx, x + 17, 254, 8, ctx.fillStyle);
  }
  // jars and bowls on the counter
  const jar = (x, c) => { rr(ctx, x, 330, 30, 44, 9); ctx.fillStyle = c; ctx.fill(); rr(ctx, x + 4, 322, 22, 10, 4); ctx.fillStyle = '#7a4a21'; ctx.fill(); };
  jar(262, '#57a773'); jar(308, '#e8b64c'); jar(354, '#7fb3d5');
  circ(ctx, 404, 360, 15, '#d94f70'); circ(ctx, 404, 352, 6, '#f2a03d');
  // ground
  ctx.fillStyle = '#2e2148'; ctx.fillRect(0, 396, PANEL_W, 74);
  const rnd = seeded(31);
  for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.ellipse(rnd() * PANEL_W, 404 + rnd() * 58, 16 + rnd() * 14, 5, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,220,160,.08)'; ctx.fill(); }
  // apple crate (one apple missing in the twin)
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(104, 398, 94, 52);
  line(ctx, 104, 415, 198, 415, '#6e4525', 4); line(ctx, 104, 433, 198, 433, '#6e4525', 4);
  const apples = [[122, 396], [150, 390], [178, 396], [136, 380], [164, 380]];
  apples.forEach(([x, y], i) => {
    if (v && i === 1) return;
    circ(ctx, x, y, 13, i % 2 ? '#d94f4f' : '#e4572e');
    line(ctx, x, y - 12, x + 3, y - 19, '#4a2c18', 3);
    ctx.beginPath(); ctx.ellipse(x + 8, y - 16, 7, 4, -0.6, 0, Math.PI * 2); ctx.fillStyle = '#57a773'; ctx.fill();
  });
  // cat with a collar that changes colour
  ctx.beginPath(); ctx.ellipse(458, 414, 34, 24, 0, 0, Math.PI * 2); ctx.fillStyle = '#3b3350'; ctx.fill();
  circ(ctx, 432, 392, 19, '#3b3350');
  poly(ctx, [[418, 382], [420, 364], [432, 376]], '#3b3350');
  poly(ctx, [[438, 376], [450, 364], [450, 384]], '#3b3350');
  circ(ctx, 426, 390, 3, '#ffd97a'); circ(ctx, 440, 390, 3, '#ffd97a');
  ctx.beginPath(); ctx.arc(488, 404, 20, -0.4, 1.9); ctx.strokeStyle = '#3b3350'; ctx.lineWidth = 9; ctx.stroke();
  ctx.beginPath(); ctx.arc(434, 402, 15, 0.25, Math.PI - 0.25); ctx.strokeStyle = v ? '#3d8bfd' : '#e4572e'; ctx.lineWidth = 6; ctx.stroke();
  circ(ctx, 434, 416, 5, '#e8b64c');
  lantern(ctx, 66, 356, '#f2a03d', 20); lantern(ctx, 528, 348, '#d94f70', 20);
}

// ---- Level 2: Harbour at Dawn ---------------------------------------------

function drawHarbour(ctx, v) {
  sky(ctx, '#f7c98b', '#fdeeda');
  circ(ctx, 300, 208, 44, '#ffb45e'); circ(ctx, 300, 208, 58, 'rgba(255,180,94,.35)');
  // clouds (one grows a bump)
  const cloud = (x, y, s, extra) => {
    ctx.fillStyle = '#fff6ea';
    circ(ctx, x, y, 24 * s, '#fff6ea'); circ(ctx, x + 30 * s, y + 4 * s, 19 * s, '#fff6ea');
    circ(ctx, x - 30 * s, y + 6 * s, 17 * s, '#fff6ea');
    if (extra) circ(ctx, x + 6 * s, y - 20 * s, 17 * s, '#fff6ea');
    rr(ctx, x - 46 * s, y, 94 * s, 18 * s, 9 * s); ctx.fill();
  };
  cloud(398, 70, 1, v); cloud(150, 128, 0.72, false);
  // gulls (one missing in the twin)
  const gull = (x, y, s) => {
    ctx.beginPath(); ctx.arc(x - 13 * s, y, 13 * s, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(x + 13 * s, y, 13 * s, Math.PI * 1.05, Math.PI * 1.85);
    ctx.strokeStyle = '#5a6b7d'; ctx.lineWidth = 3.4; ctx.stroke();
  };
  if (!v) gull(118, 84, 1);
  gull(196, 58, 0.75); gull(486, 118, 0.85);
  // sea
  const g = ctx.createLinearGradient(0, 250, 0, PANEL_H);
  g.addColorStop(0, '#7fc4bd'); g.addColorStop(1, '#2e7d8c');
  ctx.fillStyle = g; ctx.fillRect(0, 250, PANEL_W, 220);
  const rnd = seeded(47);
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 34; i++) {
    const x = rnd() * PANEL_W, y = 262 + rnd() * 196, w = 14 + rnd() * 30;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 4, x + w, y); ctx.stroke();
  }
  // sun path on the water
  ctx.fillStyle = 'rgba(255,196,110,.5)';
  for (let i = 0; i < 7; i++) ctx.fillRect(272 - i * 4, 262 + i * 26, 56 + i * 8, 7);
  // sailboat: flag + sail stripe differ
  line(ctx, 300, 138, 300, 330, '#6e4525', 7);
  poly(ctx, [[300, 140], [344, 152], [300, 166]], v ? '#3d8bfd' : '#e4572e');
  poly(ctx, [[306, 176], [306, 318], [392, 318]], '#fffaf0');
  if (!v) { ctx.save(); ctx.beginPath(); ctx.moveTo(306, 176); ctx.lineTo(306, 318); ctx.lineTo(392, 318); ctx.closePath(); ctx.clip(); ctx.fillStyle = '#e4572e'; ctx.fillRect(306, 232, 90, 17); ctx.restore(); }
  poly(ctx, [[292, 196], [292, 318], [222, 318]], '#f4ead5');
  poly(ctx, [[214, 322], [402, 322], [372, 362], [244, 362]], '#8c4a2f');
  ctx.fillStyle = '#6e3822'; ctx.fillRect(214, 322, 188, 10);
  circ(ctx, 272, 342, 8, '#ffd97a'); circ(ctx, 308, 342, 8, '#ffd97a'); circ(ctx, 344, 342, 8, '#ffd97a');
  // lighthouse (band colour differs)
  poly(ctx, [[478, 392], [492, 196], [524, 196], [538, 392]], '#f7f2e7');
  ctx.fillStyle = v ? '#2e7d8c' : '#d94f4f';
  poly(ctx, [[488, 252], [528, 252], [532, 292], [484, 292]], ctx.fillStyle);
  poly(ctx, [[482, 330], [534, 330], [537, 366], [479, 366]], '#d94f4f');
  rr(ctx, 490, 166, 36, 32, 4); ctx.fillStyle = '#ffd97a'; ctx.fill();
  poly(ctx, [[484, 168], [508, 140], [532, 168]], '#37424f');
  poly(ctx, [[462, 392], [554, 392], [580, 438], [436, 438]], '#6b7a89');
  // dock, fish sign (eye), barrel (band), buoy (colour)
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(0, 404, 250, 16);
  for (let x = 16; x < 250; x += 42) ctx.fillRect(x, 420, 12, 50);
  line(ctx, 86, 252, 86, 404, '#6e4525', 7);
  ctx.beginPath(); ctx.ellipse(86, 300, 40, 24, 0, 0, Math.PI * 2); ctx.fillStyle = '#2e7d8c'; ctx.fill();
  poly(ctx, [[120, 300], [146, 282], [146, 318]], '#2e7d8c');
  if (!v) circ(ctx, 66, 294, 5, '#fffaf0');
  ctx.beginPath(); ctx.arc(96, 300, 14, -0.9, 0.9); ctx.strokeStyle = '#bfe6e0'; ctx.lineWidth = 3.4; ctx.stroke();
  const barrel = (x, bands) => {
    ctx.beginPath(); ctx.ellipse(x, 408, 26, 34, 0, 0, Math.PI * 2); ctx.fillStyle = '#a06a3b'; ctx.fill();
    ctx.strokeStyle = '#5d3a24'; ctx.lineWidth = 5;
    for (const dy of bands) { ctx.beginPath(); ctx.ellipse(x, 408 + dy, 25, 9, 0, 0.15, Math.PI - 0.15); ctx.stroke(); }
  };
  barrel(168, v ? [-20, 20] : [-20, 0, 20]); barrel(222, [-20, 0, 20]);
  circ(ctx, 452, 386, 20, v ? '#57a773' : '#e4572e');
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(434, 380, 36, 11);
  line(ctx, 452, 366, 452, 348, '#37424f', 4); circ(ctx, 452, 344, 6, '#ffd97a');
}

// ---- Level 3: Tea Garden ---------------------------------------------------

function drawGarden(ctx, v) {
  sky(ctx, '#cfe8d8', '#f4f1dc');
  circ(ctx, 500, 58, 30, '#ffe9a8');
  // distant hills + fence (one post grows)
  poly(ctx, [[0, 250], [150, 160], [320, 250]], '#9dc49a');
  poly(ctx, [[260, 250], [430, 150], [580, 250]], '#86b586');
  ctx.fillStyle = '#a8c69a'; ctx.fillRect(0, 250, PANEL_W, 220);
  for (let x = 452; x <= 548; x += 24) {
    const h = v && x === 500 ? 74 : 52;
    rr(ctx, x - 6, 356 - h, 12, h, 4); ctx.fillStyle = '#8a6a45'; ctx.fill();
  }
  line(ctx, 446, 322, 556, 322, '#8a6a45', 6); line(ctx, 446, 344, 556, 344, '#8a6a45', 6);
  // cherry tree (blossom colour) + bamboo (a leaf)
  ctx.beginPath(); ctx.moveTo(96, 330); ctx.quadraticCurveTo(104, 240, 86, 170);
  ctx.strokeStyle = '#5d4030'; ctx.lineWidth = 17; ctx.stroke();
  line(ctx, 92, 210, 150, 150, '#5d4030', 10); line(ctx, 90, 190, 40, 140, '#5d4030', 9);
  const blossom = v ? '#fdfbf4' : '#f6b8cd';
  for (const [x, y, r] of [[112, 92, 46], [58, 126, 36], [162, 128, 38], [112, 140, 40], [30, 92, 26], [192, 92, 27]])
    circ(ctx, x, y, r, blossom);
  const rnd = seeded(71);
  for (let i = 0; i < 22; i++) circ(ctx, 30 + rnd() * 190, 60 + rnd() * 130, 3.4, v ? '#f6b8cd' : '#fdfbf4');
  for (const x of [512, 536, 558]) {
    ctx.fillStyle = '#5f9e63'; ctx.fillRect(x - 6, 150, 12, 210);
    for (let y = 190; y < 360; y += 42) line(ctx, x - 7, y, x + 7, y, '#47794c', 4);
  }
  const leaf = (x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(20, 0, 22, 6, 0, 0, Math.PI * 2); ctx.fillStyle = '#6db56f'; ctx.fill(); ctx.restore(); };
  leaf(512, 176, -0.5); leaf(536, 158, 0.4); if (!v) leaf(532, 210, 2.7); leaf(558, 196, -0.3); leaf(512, 240, 2.9);
  // umbrella (a dot) over a tea table (cup colour)
  line(ctx, 448, 128, 448, 330, '#6e4525', 6);
  ctx.beginPath(); ctx.arc(448, 140, 96, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#c94f6d'; ctx.fill();
  for (const [x, y] of [[392, 112], [448, 84], [504, 112], [420, 128], [478, 128]]) {
    if (v && x === 448) continue;
    circ(ctx, x, y, 9, '#fdeeda');
  }
  ctx.fillStyle = '#7a5230'; ctx.fillRect(386, 336, 124, 12); ctx.fillRect(402, 348, 12, 44); ctx.fillRect(482, 348, 12, 44);
  rr(ctx, 420, 308, 42, 28, 8); ctx.fillStyle = '#3d7d8c'; ctx.fill();
  ctx.beginPath(); ctx.arc(466, 322, 12, -1.1, 1.1); ctx.strokeStyle = '#3d7d8c'; ctx.lineWidth = 6; ctx.stroke();
  poly(ctx, [[420, 314], [398, 300], [420, 300]], '#3d7d8c');
  const cup = (x, c) => { poly(ctx, [[x - 13, 320], [x + 13, 320], [x + 9, 336], [x - 9, 336]], c); };
  cup(322, v ? '#e4572e' : '#f4ead5'); cup(486, '#f4ead5');
  ctx.fillStyle = '#7a5230'; ctx.fillRect(292, 336, 62, 10); ctx.fillRect(316, 346, 12, 40);
  // stone lantern (lights up)
  ctx.fillStyle = '#8d99a6';
  poly(ctx, [[58, 252], [110, 252], [96, 232], [72, 232]], '#7c8a99');
  rr(ctx, 68, 252, 32, 34, 4); ctx.fill();
  rr(ctx, 76, 260, 16, 18, 3); ctx.fillStyle = v ? '#ffd97a' : '#5d6a78'; ctx.fill();
  ctx.fillStyle = '#8d99a6'; ctx.fillRect(78, 286, 12, 52); ctx.fillRect(62, 338, 44, 12);
  // pond, bridge (a plank), koi (colour), frog
  ctx.beginPath(); ctx.ellipse(292, 412, 238, 54, 0, 0, Math.PI * 2); ctx.fillStyle = '#8fc9c4'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(292, 406, 222, 46, 0, 0, Math.PI * 2); ctx.fillStyle = '#a8dcd6'; ctx.fill();
  for (let i = 0; i < 9; i++) {
    const x = 196 + i * 24, y = 322 - Math.sin((i / 8) * Math.PI) * 26;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.cos((i / 8) * Math.PI) * -0.42);
    ctx.fillStyle = v && i === 4 ? '#c94f6d' : '#a06a3b'; ctx.fillRect(-11, -7, 22, 14); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(292, 356, 108, Math.PI * 1.12, Math.PI * 1.88);
  ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 6; ctx.stroke();
  const koi = (x, y, c, flip) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 12, 0, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    poly(ctx, [[-28, 0], [-46, -13], [-46, 13]], c); circ(ctx, 18, -3, 3.4, '#263238'); ctx.restore();
  };
  koi(188, 404, v ? '#3d8bfd' : '#e4572e', 1); koi(356, 428, '#f4ead5', -1);
  for (const [x, y] of [[128, 428], [452, 402]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 26, 10, 0, 0, Math.PI * 2); ctx.fillStyle = '#5f9e63'; ctx.fill();
  }
  circ(ctx, 128, 420, 8, '#f6b8cd');
  if (!v) {
    ctx.beginPath(); ctx.ellipse(398, 416, 17, 12, 0, 0, Math.PI * 2); ctx.fillStyle = '#57a773'; ctx.fill();
    circ(ctx, 390, 404, 6, '#57a773'); circ(ctx, 406, 404, 6, '#57a773');
    circ(ctx, 390, 403, 2.6, '#263238'); circ(ctx, 406, 403, 2.6, '#263238');
  }
  const rnd2 = seeded(97);
  for (let i = 0; i < 30; i++) circ(ctx, rnd2() * PANEL_W, 262 + rnd2() * 90, 3, i % 3 ? '#f6b8cd' : '#ffffff');
}

// ---- Level 4: Snowy Village ------------------------------------------------

function drawSnow(ctx, v) {
  sky(ctx, '#26355e', '#5d76a8');
  stars(ctx, 131, 60);
  circ(ctx, 522, 56, 26, '#f4f1dc');
  ctx.fillStyle = '#eef3fa'; ctx.fillRect(0, 356, PANEL_W, 114);
  poly(ctx, [[0, 356], [160, 318], [340, 356]], '#dfe9f5');
  poly(ctx, [[300, 356], [470, 312], [580, 356]], '#e6eef8');
  // pine tree with star + ornaments
  const pine = (x, base, s) => {
    ctx.fillStyle = '#5d4030'; ctx.fillRect(x - 8 * s, base - 34 * s, 16 * s, 36 * s);
    for (let i = 0; i < 3; i++) {
      const w = (86 - i * 20) * s, y = base - (30 + i * 52) * s;
      poly(ctx, [[x - w, y], [x + w, y], [x, y - 78 * s]], i % 2 ? '#2f6b4f' : '#35785a');
      poly(ctx, [[x - w * 0.55, y - 34 * s], [x + w * 0.55, y - 34 * s], [x, y - 78 * s]], 'rgba(238,243,250,.85)');
    }
  };
  pine(96, 392, 1.25); pine(548, 380, 0.8);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? 9 : 20;
    const px = 96 + Math.cos(a) * rad, py = 150 + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = v ? '#3d8bfd' : '#ffd94d'; ctx.fill();
  const orns = [[70, 220, '#e4572e'], [122, 238, '#ffd94d'], [88, 282, '#d94f70'], [128, 268, '#57a773'], [62, 318, '#3d8bfd'], [112, 330, '#e4572e']];
  orns.forEach(([x, y, c], i) => circ(ctx, x, y, 8, v && i === 3 ? '#e4572e' : c));
  // cottage: smoke, icicle, wreath bow, curtain
  ctx.fillStyle = '#7a4a3a'; ctx.fillRect(262, 216, 238, 150);
  poly(ctx, [[244, 222], [381, 138], [518, 222]], '#5d3a2e');
  poly(ctx, [[244, 222], [381, 138], [518, 222], [496, 222], [381, 156], [266, 222]], '#eef3fa');
  ctx.fillStyle = '#6b4a3f'; ctx.fillRect(404, 112, 34, 58);
  const puff = (x, y, r) => circ(ctx, x, y, r, 'rgba(240,244,250,.92)');
  puff(421, 96, 15); if (!v) puff(398, 84, 19); puff(372, 66, 14); puff(348, 52, 10);
  for (const x of [268, 292, 316, 446, 470]) {
    if (v && x === 292) continue;
    poly(ctx, [[x - 6, 220], [x + 6, 220], [x, 248]], '#cfe6f7');
  }
  rr(ctx, 332, 262, 52, 104, 6); ctx.fillStyle = '#4f6b8a'; ctx.fill();
  circ(ctx, 374, 318, 5, '#ffd94d');
  ctx.beginPath(); ctx.arc(356, 268, 19, 0, Math.PI * 2); ctx.strokeStyle = '#2f6b4f'; ctx.lineWidth = 10; ctx.stroke();
  poly(ctx, [[356, 288], [342, 302], [356, 306]], v ? '#3d8bfd' : '#d94f4f');
  poly(ctx, [[356, 288], [370, 302], [356, 306]], v ? '#3d8bfd' : '#d94f4f');
  const winSnow = (x, curtain) => {
    rr(ctx, x, 216, 48, 48, 5); ctx.fillStyle = '#ffd97a'; ctx.fill();
    if (curtain) { ctx.fillStyle = '#c94f6d'; ctx.fillRect(x, 216, 24, 48); }
    line(ctx, x + 24, 216, x + 24, 264, '#5d3a2e', 4);
  };
  winSnow(282, false); winSnow(428, v);
  // snowman: nose direction
  circ(ctx, 196, 404, 36, '#ffffff'); circ(ctx, 196, 348, 25, '#ffffff');
  circ(ctx, 188, 342, 3.4, '#263238'); circ(ctx, 204, 342, 3.4, '#263238');
  if (v) poly(ctx, [[196, 350], [196, 380], [208, 352]], '#e4572e');
  else poly(ctx, [[204, 348], [238, 356], [204, 360]], '#e4572e');
  line(ctx, 172, 392, 138, 362, '#5d4030', 6); line(ctx, 220, 392, 254, 366, '#5d4030', 6);
  ctx.fillStyle = '#c94f6d'; ctx.fillRect(176, 366, 40, 11); ctx.fillRect(204, 374, 12, 30);
  circ(ctx, 196, 398, 4, '#263238'); circ(ctx, 196, 416, 4, '#263238');
  // sled, mailbox flag, footprints
  ctx.strokeStyle = v ? '#3d7d8c' : '#c94f4f'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(282, 424); ctx.lineTo(352, 424); ctx.quadraticCurveTo(366, 424, 362, 408); ctx.stroke();
  line(ctx, 292, 424, 292, 404, '#7a5230', 6); line(ctx, 340, 424, 340, 404, '#7a5230', 6);
  ctx.fillStyle = v ? '#3d7d8c' : '#c94f4f'; ctx.fillRect(282, 394, 72, 12);
  line(ctx, 502, 404, 502, 444, '#5d4030', 7);
  rr(ctx, 476, 364, 54, 38, 10); ctx.fillStyle = '#4f6b8a'; ctx.fill();
  ctx.fillStyle = '#ffd94d';
  if (v) ctx.fillRect(524, 382, 8, 22); else ctx.fillRect(524, 356, 8, 26);
  const prints = [[398, 442], [424, 430], [450, 442], [476, 430]];
  prints.forEach(([x, y], i) => {
    if (v && i === 1) return;
    ctx.beginPath(); ctx.ellipse(x, y, 11, 6, 0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(120,150,190,.55)'; ctx.fill();
  });
  const rnd = seeded(151);
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < 70; i++) circ(ctx, rnd() * PANEL_W, rnd() * PANEL_H, 1.6 + rnd() * 2.2, 'rgba(255,255,255,.9)');
}

const PAINTERS = [drawMarket, drawHarbour, drawGarden, drawSnow];

/** Paint one panel of a level. `altered` switches the differences on. */
export function paintScene(ctx, levelIndex, altered) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, PANEL_W, PANEL_H); ctx.clip();
  PAINTERS[levelIndex](ctx, altered);
  ctx.restore();
}
