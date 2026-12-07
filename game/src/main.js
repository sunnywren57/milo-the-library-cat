// main.js — boots the game: the render loop, the top bar, the win screen,
// and the tiny WebAudio blips (synthesised, no sound files, no network).

import { CANVAS_W, CANVAS_H, TOP_BAR, TITLE, SUBTITLE, LINES } from './config.js';
import { state, currentObjective } from './state.js';
import { drawScene } from './scene.js';
import { drawDialogue, roundRect } from './dialogue.js';
import { drawInventory } from './inventory.js';
import { drawHotspotGlows, drawFocusRing, drawTooltip } from './hotspots.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// --- tiny sounds: short oscillator blips, created on first user gesture ---
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}
const BLIPS = {
  click: () => tone(520, 0.07, 'triangle', 0.06),
  paper: () => { tone(300, 0.08, 'triangle', 0.05); tone(420, 0.1, 'triangle', 0.05, 0.07); },
  chirp: () => { tone(1180, 0.09, 'sine', 0.06); tone(1560, 0.12, 'sine', 0.05, 0.1); },
  key: () => { tone(880, 0.08, 'triangle', 0.07); tone(1320, 0.14, 'triangle', 0.06, 0.08); },
  locked: () => tone(140, 0.16, 'square', 0.05),
  unlock: () => { tone(660, 0.09, 'triangle', 0.07); tone(990, 0.16, 'triangle', 0.06, 0.09); },
  purr: () => { tone(180, 0.18, 'sine', 0.07); tone(150, 0.22, 'sine', 0.05, 0.12); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.07, i * 0.12)); },
};

// --- the game object handed to input.js and hotspots.js ---
const game = {
  state,
  winButtonRect: null,
  blip(name) {
    if (BLIPS[name]) BLIPS[name]();
  },
  onWin() {
    // The win overlay is drawn by the loop once state.won is true.
  },
};

const input = attachInput(canvas, game);

// --- drawing ---

function drawTopBar() {
  ctx.save();
  ctx.fillStyle = '#241608';
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  ctx.fillStyle = '#f2c14e';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(TITLE, 24, TOP_BAR.h / 2 + 1);
  const titleW = ctx.measureText(TITLE).width;
  ctx.fillStyle = '#cbb27f';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(SUBTITLE, 24 + titleW + 20, TOP_BAR.h / 2 + 2);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '18px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(currentObjective(), 1256, TOP_BAR.h / 2 + 1);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8a6a3b';
  ctx.fillRect(0, TOP_BAR.h - 2, CANVAS_W, 2);
  ctx.restore();
}

function drawWinScreen() {
  ctx.save();
  // Dim the scene behind.
  ctx.fillStyle = 'rgba(20, 12, 4, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Panel.
  const pw = 720;
  const ph = 320;
  const px = (CANVAS_W - pw) / 2;
  const py = 200;
  ctx.fillStyle = '#f7ead0';
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.fill();
  ctx.strokeStyle = '#c9922e';
  ctx.lineWidth = 4;
  ctx.stroke();
  // Golden star.
  ctx.fillStyle = '#c9922e';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 26 : 11;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const sx = px + pw / 2 + Math.cos(a) * r;
    const sy = py + 62 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();
  // Title + body.
  ctx.fillStyle = '#2b1d12';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(LINES.winTitle, px + pw / 2, py + 122);
  ctx.font = '21px Georgia, serif';
  const body = LINES.winBody;
  // Wrap the body by hand to two lines.
  ctx.fillText('Milo purrs happily. The golden book is back on its shelf,', px + pw / 2, py + 162);
  ctx.fillText('the lamp is low, and the library is safe for another night.', px + pw / 2, py + 192);
  void body;
  // Play again button.
  const bw = 220;
  const bh = 54;
  const bx = px + (pw - bw) / 2;
  const by = py + ph - 88;
  game.winButtonRect = { x: bx, y: by, w: bw, h: bh };
  ctx.fillStyle = '#3f7d4e';
  roundRect(ctx, bx, by, bw, bh, 12);
  ctx.fill();
  ctx.strokeStyle = '#2c5a37';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff8e8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(LINES.playAgain, px + pw / 2, by + bh / 2 + 1);
  ctx.fillStyle = '#8a6a3b';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('or press Enter', px + pw / 2, by + bh + 24);
  ctx.textAlign = 'left';
  ctx.restore();
}

function render(time) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawTopBar();
  drawScene(ctx, state, time);
  drawHotspotGlows(ctx, state, time);
  drawFocusRing(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawTooltip(ctx, input.hover, input.mouseX, input.mouseY);
  if (state.won) drawWinScreen();
}

// --- the loop ---
let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  state.time += dt;
  render(state.time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A hook for the screenshot driver: the page sets window.__miloState.
window.__milo = { state, game };
