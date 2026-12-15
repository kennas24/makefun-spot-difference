// game.js — Lantern Twins: state, input, HUD and the frame loop.
// Two near-identical pictures sit side by side; click (or keyboard-mark)
// every difference. Found spots ring themselves on BOTH panels, the
// counter always says how many remain, hints pulse without giving the
// answer away, and wrong clicks cost time.

import { LEVELS, PANEL_W, PANEL_H, paintScene } from './scenes.js';
import { playFound, playWrong, playHint, playWin, toggleMute, isMuted } from './audio.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
const PANELS = [{ x: 36, y: 168 }, { x: 664, y: 168 }];

export class SpotGame {
  constructor(canvas, statusEl) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.statusEl = statusEl;
    this.levelIndex = 0;
    this.totalScore = 0;
    this.best = Number(localStorage.getItem('lantern-twins-best') || 0);
    this.mouse = { x: -99, y: -99, down: false };
    this.cursor = { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
    this.magnifier = false;
    this.shot = null;
    this.startLevel(0);
    this.bindInput();
    this.applyShotMode();
    this.last = performance.now();
    requestAnimationFrame((t) => this.frame(t));
  }

  // ---- level lifecycle ----------------------------------------------------

  startLevel(index) {
    this.levelIndex = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
    const level = LEVELS[this.levelIndex];
    this.found = new Set();
    this.mistakes = 0;
    this.hintsLeft = 3;
    this.streak = 0;
    this.score = 0;
    this.penaltySec = 0;
    this.elapsed = 0;
    this.running = true;
    this.finished = false;
    this.hintId = null;
    this.hintUntil = 0;
    this.wrongMarks = [];
    this.bursts = [];
    this.shakeUntil = 0;
    this.message = `Find ${level.diffs.length} differences`;
    this.announce(`${level.name}. Find ${level.diffs.length} differences.`);
  }

  get level() { return LEVELS[this.levelIndex]; }
  get remaining() { return this.level.diffs.length - this.found.size; }
  get clock() { return this.elapsed + this.penaltySec; }

  announce(text) { if (this.statusEl) this.statusEl.textContent = text; }

  // Screenshot staging (?shot=cover|hint|pair|complete): the same real
  // game, pre-played to a readable moment for the entry's screenshots.
  applyShotMode() {
    const q = new URLSearchParams(location.search);
    const shot = q.get('shot');
    if (!shot) return;
    this.shot = shot;
    const lvl = Number(q.get('level') || 0);
    this.startLevel(lvl);
    const n = shot === 'complete' ? this.level.diffs.length
      : shot === 'hint' ? 2 : 3;
    this.level.diffs.slice(0, n).forEach((d) => this.found.add(d.id));
    this.score = n * 140;
    this.streak = n;
    this.message = `${n} ringed — ${this.remaining} still hiding`;
    this.elapsed = shot === 'complete' ? 74 : 41;
    if (shot === 'hint') {
      this.hintsLeft = 2;
      this.hintId = this.level.diffs[n].id;
      this.hintUntil = performance.now() + 60000;
      this.message = 'Hint: look inside the pulsing ring…';
    }
    if (shot === 'complete') {
      this.finished = true;
      this.running = false;
      this.message = 'Every difference found!';
    }
  }

  // ---- input ---------------------------------------------------------------

  bindInput() {
    const toView = (e) => {
      const r = this.canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * VIEW_W,
        y: ((e.clientY - r.top) / r.height) * VIEW_H,
      };
    };
    this.canvas.addEventListener('pointermove', (e) => {
      const p = toView(e);
      this.mouse.x = p.x; this.mouse.y = p.y;
      this.cursor.visible = false;
    });
    this.canvas.addEventListener('pointerdown', (e) => {
      const p = toView(e);
      this.mouse.x = p.x; this.mouse.y = p.y;
      this.handleClick(p.x, p.y);
    });
    window.addEventListener('keydown', (e) => this.handleKey(e));
  }

  buttons() {
    return [
      { id: 'hint', x: 36, y: 666, w: 168, h: 42, label: `💡 Hint (${this.hintsLeft})  H` },
      { id: 'lens', x: 216, y: 666, w: 196, h: 42, label: `${this.magnifier ? '🔍 Lens on' : '🔍 Lens'}  Z` },
      { id: 'restart', x: 424, y: 666, w: 168, h: 42, label: '↻ Restart  R' },
      { id: 'next', x: 1088, y: 666, w: 156, h: 42, label: this.finished ? 'Next ▶  N' : 'Skip ▶  N' },
    ];
  }

  handleClick(x, y) {
    for (const b of this.buttons()) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        this.pressButton(b.id);
        return;
      }
    }
    if (this.finished) { this.nextLevel(); return; }
    for (let i = 0; i < 2; i++) {
      const p = PANELS[i];
      if (x >= p.x && x <= p.x + PANEL_W && y >= p.y && y <= p.y + PANEL_H) {
        this.markAt(x - p.x, y - p.y, i);
        return;
      }
    }
  }

  pressButton(id) {
    if (id === 'hint') this.useHint();
    else if (id === 'lens') { this.magnifier = !this.magnifier; this.message = this.magnifier ? 'Magnifier on — move over a picture' : 'Magnifier off'; }
    else if (id === 'restart') this.startLevel(this.levelIndex);
    else if (id === 'next') this.nextLevel();
  }

  nextLevel() {
    this.totalScore += this.score;
    this.startLevel(this.levelIndex + 1);
  }

  handleKey(e) {
    const k = e.key.toLowerCase();
    const step = e.shiftKey ? 6 : 22;
    if (k.startsWith('arrow')) {
      e.preventDefault();
      this.cursor.visible = true;
      if (k === 'arrowleft') this.cursor.x -= step;
      if (k === 'arrowright') this.cursor.x += step;
      if (k === 'arrowup') this.cursor.y -= step;
      if (k === 'arrowdown') this.cursor.y += step;
      if (this.cursor.x < 0 && this.cursor.panel === 1) { this.cursor.panel = 0; this.cursor.x += PANEL_W; }
      if (this.cursor.x > PANEL_W && this.cursor.panel === 0) { this.cursor.panel = 1; this.cursor.x -= PANEL_W; }
      this.cursor.x = Math.max(0, Math.min(PANEL_W, this.cursor.x));
      this.cursor.y = Math.max(0, Math.min(PANEL_H, this.cursor.y));
    } else if (k === 'enter' || k === ' ') {
      e.preventDefault();
      if (this.finished) this.nextLevel();
      else if (this.cursor.visible) this.markAt(this.cursor.x, this.cursor.y, this.cursor.panel);
    } else if (k === 'tab') {
      e.preventDefault();
      this.cursor.visible = true;
      this.cursor.panel = 1 - this.cursor.panel;
    } else if (k === 'h') this.useHint();
    else if (k === 'z') this.pressButton('lens');
    else if (k === 'r') this.startLevel(this.levelIndex);
    else if (k === 'n') this.nextLevel();
    else if (k === 's') this.message = toggleMute() ? 'Sound off' : 'Sound on';
    else if (k >= '1' && k <= '4') this.startLevel(Number(k) - 1);
  }

  // ---- the hunt -------------------------------------------------------------

  markAt(x, y, panel) {
    if (this.finished) return;
    const hit = this.level.diffs.find((d) =>
      !this.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 12);
    if (hit) {
      this.found.add(hit.id);
      this.streak += 1;
      const gain = 100 + this.streak * 20;
      this.score += gain;
      this.message = `Found: ${hit.label}  (+${gain})`;
      this.announce(`Found ${hit.label}. ${this.remaining} remaining.`);
      this.bursts.push({ x: hit.x, y: hit.y, at: performance.now() });
      if (this.hintId === hit.id) this.hintId = null;
      playFound(this.streak);
      if (this.remaining === 0) this.finishLevel();
    } else {
      const already = this.level.diffs.some((d) =>
        this.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 12);
      if (already) { this.message = 'That one is already ringed'; return; }
      this.mistakes += 1;
      this.streak = 0;
      this.penaltySec += 5;
      this.score = Math.max(0, this.score - 30);
      this.message = 'Not there — +5 seconds';
      this.wrongMarks.push({ x, y, panel, at: performance.now() });
      this.shakeUntil = performance.now() + 260;
      playWrong();
    }
  }

  useHint() {
    if (this.finished || this.hintsLeft <= 0) {
      if (this.hintsLeft <= 0) this.message = 'No hints left — trust your eyes';
      return;
    }
    const left = this.level.diffs.filter((d) => !this.found.has(d.id));
    if (!left.length) return;
    const pick = left[Math.floor(Math.random() * left.length)];
    this.hintsLeft -= 1;
    this.score = Math.max(0, this.score - 50);
    this.hintId = pick.id;
    this.hintUntil = performance.now() + 2600;
    this.message = 'Hint: look inside the pulsing ring…';
    playHint();
  }

  finishLevel() {
    this.finished = true;
    this.running = false;
    const timeBonus = Math.max(0, Math.round((this.level.par - this.clock) * 4));
    this.score += timeBonus;
    this.message = 'Every difference found!';
    this.announce(`Level complete in ${fmtTime(this.clock)}. Score ${this.score}.`);
    const campaign = this.totalScore + this.score;
    if (campaign > this.best) {
      this.best = campaign;
      localStorage.setItem('lantern-twins-best', String(this.best));
    }
    playWin();
  }

  stars() {
    if (this.mistakes === 0 && this.hintsLeft === 3) return 3;
    if (this.mistakes <= 3 && this.hintsLeft >= 1) return 2;
    return 1;
  }

  // ---- drawing ---------------------------------------------------------------

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (this.running && !this.shot) this.elapsed += dt;
    if (this.hintId && now > this.hintUntil) this.hintId = null;
    this.draw(now);
    requestAnimationFrame((t) => this.frame(t));
  }

  draw(now) {
    const ctx = this.ctx;
    const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    bg.addColorStop(0, '#241a3f'); bg.addColorStop(1, '#171126');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    this.drawHeader(now);
    const shake = now < this.shakeUntil ? Math.sin(now / 18) * 4 : 0;
    PANELS.forEach((p, i) => this.drawPanel(p.x + shake, p.y, i === 1, now));
    this.drawFooter(now);
    if (this.magnifier) this.drawMagnifier(now);
    if (this.finished) this.drawComplete(now);
  }

  drawHeader(now) {
    const ctx = this.ctx;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '800 40px Georgia, serif';
    ctx.fillText('🏮 Lantern Twins', 36, 42);
    ctx.font = '600 19px system-ui, sans-serif';
    ctx.fillStyle = '#cbb8e8';
    ctx.fillText(`${this.level.name} — ${this.level.place}`, 38, 82);
    // remaining counter: the heart of the HUD
    const pulse = 1 + Math.sin(now / 320) * 0.02;
    ctx.save();
    ctx.translate(640, 58); ctx.scale(pulse, pulse);
    ctx.beginPath(); ctx.roundRect(-168, -40, 336, 80, 20);
    ctx.fillStyle = this.remaining ? '#e4572e' : '#57a773'; ctx.fill();
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffaf0';
    ctx.font = '800 34px system-ui, sans-serif';
    ctx.fillText(this.remaining ? `${this.remaining} still to find` : 'All found! 🎉', 0, -8);
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillText(`${this.found.size} of ${this.level.diffs.length} ringed`, 0, 22);
    ctx.restore();
    // progress dots
    this.level.diffs.forEach((d, i) => {
      const x = 640 + (i - (this.level.diffs.length - 1) / 2) * 30;
      ctx.beginPath(); ctx.arc(x, 122, 10, 0, Math.PI * 2);
      ctx.fillStyle = this.found.has(d.id) ? '#ffd94d' : 'rgba(255,255,255,.16)';
      ctx.fill();
      ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2; ctx.stroke();
      if (this.found.has(d.id)) {
        ctx.fillStyle = '#7a4a21'; ctx.font = '800 12px system-ui, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('✓', x, 123);
      }
    });
    // clock / score / streak, right side
    ctx.textAlign = 'right';
    const over = this.clock > this.level.par;
    ctx.fillStyle = over ? '#ff9d7a' : '#fffaf0';
    ctx.font = '800 36px system-ui, sans-serif';
    ctx.fillText(`⏱ ${fmtTime(this.clock)}`, 1244, 40);
    ctx.font = '600 17px system-ui, sans-serif';
    ctx.fillStyle = '#cbb8e8';
    ctx.fillText(`par ${fmtTime(this.level.par)} · score ${this.totalScore + this.score} · best ${this.best}`, 1244, 76);
    ctx.fillText(this.streak >= 2 ? `🔥 streak ×${this.streak}` : `mistakes ${this.mistakes} · sound ${isMuted() ? 'off' : 'on'} (S)`, 1244, 104);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffe9a8'; ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText(this.message, 38, 122);
    ctx.fillStyle = '#9d8bc0'; ctx.font = '500 15px system-ui, sans-serif';
    ctx.fillText('Click either picture · arrows + Enter · Tab switches side · 1–4 levels', 38, 146);
  }

  drawPanel(px, py, altered, now) {
    const ctx = this.ctx;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.beginPath(); ctx.roundRect(px - 5, py - 5, PANEL_W + 10, PANEL_H + 10, 14);
    ctx.fillStyle = '#f4ead5'; ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.roundRect(px, py, PANEL_W, PANEL_H, 10); ctx.clip();
    ctx.translate(px, py);
    paintScene(ctx, this.levelIndex, altered);
    this.drawMarkers(now, altered ? 1 : 0);
    ctx.restore();
    ctx.fillStyle = '#cbb8e8'; ctx.font = '700 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(altered ? 'THE TWIN' : 'THE ORIGINAL', px + PANEL_W / 2, py + PANEL_H + 16);
  }

  drawMarkers(now, panel) {
    const ctx = this.ctx;
    for (const d of this.level.diffs) {
      if (!this.found.has(d.id)) continue;
      const wob = Math.sin(now / 280 + d.x) * 1.6;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 4 + wob, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 10 + wob, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(228,87,46,.85)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(d.x + d.r + 2, d.y - d.r - 2, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#57a773'; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '800 14px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('✓', d.x + d.r + 2, d.y - d.r - 1);
    }
    if (this.hintId) {
      const d = this.level.diffs.find((x) => x.id === this.hintId);
      if (d) {
        const grow = ((now / 14) % 46);
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 14 + grow * 0.5, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(61,139,253,${0.95 - grow / 52})`; ctx.lineWidth = 5; ctx.stroke();
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 8, 0, Math.PI * 2);
        ctx.strokeStyle = '#3d8bfd'; ctx.lineWidth = 3;
        ctx.setLineDash([8, 7]); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    for (const b of this.bursts) {
      const age = (now - b.at) / 650;
      if (age > 1) continue;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const r = 18 + age * 52;
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, 4.5 * (1 - age) + 1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,217,77,${1 - age})`; ctx.fill();
      }
    }
    this.bursts = this.bursts.filter((b) => now - b.at < 700);
    for (const m of this.wrongMarks) {
      if (m.panel !== panel) continue;
      const age = (now - m.at) / 900;
      if (age > 1) continue;
      ctx.strokeStyle = `rgba(230,57,70,${1 - age})`; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(m.x - 14, m.y - 14); ctx.lineTo(m.x + 14, m.y + 14);
      ctx.moveTo(m.x + 14, m.y - 14); ctx.lineTo(m.x - 14, m.y + 14);
      ctx.stroke();
    }
    this.wrongMarks = this.wrongMarks.filter((m) => now - m.at < 950);
    if (this.cursor.visible && this.cursor.panel === panel) {
      const { x, y } = this.cursor;
      ctx.strokeStyle = '#3d8bfd'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 34, y); ctx.lineTo(x - 12, y);
      ctx.moveTo(x + 12, y); ctx.lineTo(x + 34, y);
      ctx.moveTo(x, y - 34); ctx.lineTo(x, y - 12);
      ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 34);
      ctx.stroke();
    }
  }

  drawMagnifier(now) {
    const ctx = this.ctx;
    const { x, y } = this.mouse;
    const panel = PANELS.findIndex((p) => x >= p.x && x <= p.x + PANEL_W && y >= p.y && y <= p.y + PANEL_H);
    if (panel < 0) return;
    const p = PANELS[panel];
    const lx = x - p.x, ly = y - p.y, R = 92, zoom = 1.9;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
    ctx.translate(x, y); ctx.scale(zoom, zoom); ctx.translate(-lx, -ly);
    paintScene(ctx, this.levelIndex, panel === 1);
    this.drawMarkers(now, panel);
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + R * 0.72, y + R * 0.72); ctx.lineTo(x + R + 34, y + R + 34);
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.stroke();
  }

  drawFooter(now) {
    const ctx = this.ctx;
    for (const b of this.buttons()) {
      const hot = this.mouse.x >= b.x && this.mouse.x <= b.x + b.w && this.mouse.y >= b.y && this.mouse.y <= b.y + b.h;
      ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 12);
      ctx.fillStyle = b.id === 'hint' ? '#3d6b8c' : hot ? '#4a3670' : '#372a55';
      ctx.fill();
      ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = hot ? 3 : 1.6; ctx.stroke();
      ctx.fillStyle = '#fffaf0'; ctx.font = '700 18px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    }
    ctx.fillStyle = '#9d8bc0'; ctx.font = '500 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Wrong clicks +5s · hints −50 · streaks pay extra', 838, 688);
    void now;
  }

  drawComplete(now) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(18,12,34,.62)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    const w = 560, h = 330, x = (VIEW_W - w) / 2, y = 196;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 24);
    ctx.fillStyle = '#2b1f4d'; ctx.fill();
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 4; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe9a8'; ctx.font = '800 42px Georgia, serif';
    ctx.fillText('🎉 Pair complete!', 640, y + 58);
    ctx.font = '44px system-ui, sans-serif';
    ctx.fillText('★★★'.slice(0, this.stars()) + '☆☆☆'.slice(0, 3 - this.stars()), 640, y + 116);
    ctx.fillStyle = '#fffaf0'; ctx.font = '600 23px system-ui, sans-serif';
    ctx.fillText(`${this.level.name} · ${this.level.diffs.length} differences · 0 remaining`, 640, y + 168);
    ctx.fillText(`time ${fmtTime(this.clock)} · mistakes ${this.mistakes} · hints left ${this.hintsLeft}`, 640, y + 206);
    ctx.fillStyle = '#ffd94d'; ctx.font = '800 30px system-ui, sans-serif';
    ctx.fillText(`score ${this.totalScore + this.score}`, 640, y + 252);
    const bob = Math.sin(now / 300) * 3;
    ctx.fillStyle = '#cbb8e8'; ctx.font = '600 19px system-ui, sans-serif';
    ctx.fillText(this.levelIndex === LEVELS.length - 1
      ? 'Press N to hunt the Lantern Market again'
      : `Press N for ${LEVELS[this.levelIndex + 1].name}`, 640, y + 296 + bob);
  }
}

export function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
