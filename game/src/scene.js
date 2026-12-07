// scene.js — paints the library: dusk wall, tall bookshelf, moonlit window,
// wooden desk, hanging lamp, Milo the cat, the teapot and the locked drawer.
// Every shape is drawn with canvas paths — no images, no network.

import { COLORS, SCENE } from './config.js';
import { roundRect } from './dialogue.js';
import { drawFish, drawKey } from './inventory.js';

// Fixed geometry of the scene pieces (canvas coordinates).
export const GEOMETRY = {
  shelf: { x: 48, y: 92, w: 304, h: 448 },
  window: { x: 912, y: 92, w: 320, h: 280 },
  desk: { x: 380, y: 452, w: 520, h: 96 },
  drawer: { x: 596, y: 478, w: 168, h: 60 },
  teapot: { x: 692, y: 372, w: 120, h: 84 },
  milo: { x: 470, y: 318, w: 180, h: 140 },
  lamp: { x: 640, y: 52 },
};

// Book-spine colours, shuffled once so the shelf looks hand-painted.
const SPINE_COLORS = ['#a8442e', '#2e6b4f', '#31597f', '#c9922e', '#7a4a7e', '#b0722f', '#4a7a8a', '#8a2f3c'];
function spineColor(row, i) {
  return SPINE_COLORS[(row * 7 + i * 3) % SPINE_COLORS.length];
}

/** Draw the whole scene for the current state. `time` drives lamp flicker. */
export function drawScene(ctx, state, time) {
  drawWall(ctx, time);
  drawBookshelf(ctx);
  drawWindow(ctx, time);
  drawDesk(ctx, state);
  drawLamp(ctx, time);
  drawMilo(ctx, state, time);
  drawTeapot(ctx, state);
  drawDrawer(ctx, state);
  if (state.bookFound) drawGoldenBook(ctx, state);
}

/** Warm plaster wall, wooden floor, soft dusk vignette. */
function drawWall(ctx, time) {
  const g = ctx.createLinearGradient(0, SCENE.y, 0, SCENE.y + SCENE.h);
  g.addColorStop(0, COLORS.wallTop);
  g.addColorStop(1, COLORS.wallBottom);
  ctx.fillStyle = g;
  ctx.fillRect(SCENE.x, SCENE.y, SCENE.w, SCENE.h);
  // Floor boards.
  ctx.fillStyle = COLORS.floor;
  ctx.fillRect(0, 540, 1280, 20);
  ctx.strokeStyle = '#1d1208';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 540);
    ctx.lineTo(x - 14, 560);
    ctx.stroke();
  }
  // Faint framed pictures on the wall.
  ctx.save();
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 4;
  ctx.fillStyle = '#2c1c10';
  roundRect(ctx, 392, 120, 110, 82, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c9922e';
  ctx.beginPath();
  ctx.arc(447, 152, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e6b4f';
  ctx.fillRect(420, 168, 54, 10);
  roundRect(ctx, 392, 232, 110, 82, 6);
  ctx.fillStyle = '#2c1c10';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#31597f';
  ctx.beginPath();
  ctx.moveTo(410, 300);
  ctx.lineTo(447, 248);
  ctx.lineTo(484, 300);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The tall bookshelf, four shelves of leaning, hand-painted books. */
function drawBookshelf(ctx) {
  const s = GEOMETRY.shelf;
  ctx.save();
  // Frame.
  ctx.fillStyle = COLORS.shelfWood;
  roundRect(ctx, s.x, s.y, s.w, s.h, 8);
  ctx.fill();
  ctx.strokeStyle = COLORS.shelfWoodDark;
  ctx.lineWidth = 4;
  ctx.stroke();
  // Shelves.
  const rows = 4;
  const rowH = (s.h - 24) / rows;
  for (let r = 0; r < rows; r++) {
    const y0 = s.y + 12 + r * rowH;
    const y1 = y0 + rowH - 10;
    // Books.
    let x = s.x + 14;
    let i = 0;
    while (x < s.x + s.w - 30) {
      const bw = 16 + ((r * 5 + i * 11) % 13);
      const lean = ((r + i) % 5 === 4) ? 0.12 : 0;
      const bh = rowH - 22 - ((i * 7 + r * 3) % 10);
      ctx.save();
      ctx.translate(x + bw / 2, y1);
      ctx.rotate(lean);
      ctx.fillStyle = spineColor(r, i);
      ctx.fillRect(-bw / 2, -bh, bw, bh);
      ctx.fillStyle = 'rgba(255, 240, 200, 0.35)';
      ctx.fillRect(-bw / 2, -bh + 8, bw, 3);
      ctx.fillRect(-bw / 2, -bh + bh - 10, bw, 3);
      ctx.restore();
      x += bw + 2;
      i++;
    }
    // Shelf board.
    ctx.fillStyle = COLORS.shelfWoodDark;
    ctx.fillRect(s.x + 8, y1, s.w - 16, 8);
  }
  // A small brass plaque.
  ctx.fillStyle = COLORS.gold;
  roundRect(ctx, s.x + s.w / 2 - 52, s.y + s.h - 6, 104, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#5d3a1c';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OLD & RARE', s.x + s.w / 2, s.y + s.h + 6);
  ctx.textAlign = 'left';
  ctx.restore();
}

/** The big window: night sky, a full moon, stars, and a little bird on the sill. */
function drawWindow(ctx, time) {
  const w = GEOMETRY.window;
  ctx.save();
  // Frame.
  ctx.fillStyle = '#3a2412';
  roundRect(ctx, w.x - 8, w.y - 8, w.w + 16, w.h + 16, 10);
  ctx.fill();
  // Night sky.
  const sky = ctx.createLinearGradient(0, w.y, 0, w.y + w.h);
  sky.addColorStop(0, '#1c2a4a');
  sky.addColorStop(0.6, '#2c3f6e');
  sky.addColorStop(1, '#e8a34e');
  ctx.fillStyle = sky;
  ctx.fillRect(w.x, w.y, w.w, w.h);
  // Stars (twinkle with time).
  for (let i = 0; i < 26; i++) {
    const sx = w.x + 12 + ((i * 53) % (w.w - 24));
    const sy = w.y + 10 + ((i * 37) % 130);
    const tw = 0.45 + 0.4 * Math.sin(time * 2 + i * 1.7);
    ctx.fillStyle = `rgba(255, 250, 220, ${tw.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.6 + (i % 3) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Moon.
  const mx = w.x + w.w - 78;
  const my = w.y + 62;
  const glow = ctx.createRadialGradient(mx, my, 8, mx, my, 72);
  glow.addColorStop(0, 'rgba(255, 244, 200, 0.85)');
  glow.addColorStop(1, 'rgba(255, 244, 200, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(mx - 72, my - 72, 144, 144);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(mx, my, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d49a';
  ctx.beginPath();
  ctx.arc(mx - 12, my - 8, 7, 0, Math.PI * 2);
  ctx.arc(mx + 10, my + 12, 5, 0, Math.PI * 2);
  ctx.fill();
  // Distant rooftops.
  ctx.fillStyle = '#1a2438';
  ctx.beginPath();
  ctx.moveTo(w.x, w.y + w.h);
  ctx.lineTo(w.x, w.y + w.h - 46);
  ctx.lineTo(w.x + 70, w.y + w.h - 46);
  ctx.lineTo(w.x + 110, w.y + w.h - 70);
  ctx.lineTo(w.x + 150, w.y + w.h - 70);
  ctx.lineTo(w.x + 150, w.y + w.h - 46);
  ctx.lineTo(w.x + w.w, w.y + w.h - 46);
  ctx.lineTo(w.x + w.w, w.y + w.h);
  ctx.closePath();
  ctx.fill();
  // Window cross bars.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(w.x + w.w / 2 - 5, w.y, 10, w.h);
  ctx.fillRect(w.x, w.y + w.h / 2 - 5, w.w, 10);
  // Sill + the little bird.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(w.x - 14, w.y + w.h, w.w + 28, 14);
  const bx = w.x + 64;
  const by = w.y + w.h - 6;
  const bob = Math.sin(time * 2.4) * 2;
  ctx.fillStyle = '#5d7ea6';
  ctx.beginPath();
  ctx.ellipse(bx, by - 12 + bob, 15, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(bx + 11, by - 22 + bob, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a34e';
  ctx.beginPath();
  ctx.moveTo(bx + 18, by - 23 + bob);
  ctx.lineTo(bx + 26, by - 20 + bob);
  ctx.lineTo(bx + 18, by - 18 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d2b33';
  ctx.beginPath();
  ctx.arc(bx + 13, by - 24 + bob, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5d7ea6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx - 4, by - 2 + bob);
  ctx.lineTo(bx - 8, by + 2);
  ctx.moveTo(bx + 4, by - 2 + bob);
  ctx.lineTo(bx + 8, by + 2);
  ctx.stroke();
  ctx.restore();
}

/** The wooden desk the cat sits on, with its front face. */
function drawDesk(ctx, state) {
  const d = GEOMETRY.desk;
  ctx.save();
  // Top surface (lighter, catching the lamp).
  const top = ctx.createLinearGradient(0, d.y, 0, d.y + 22);
  top.addColorStop(0, '#8a5a30');
  top.addColorStop(1, COLORS.deskWood);
  ctx.fillStyle = top;
  roundRect(ctx, d.x - 16, d.y - 8, d.w + 32, 26, 8);
  ctx.fill();
  // Front face.
  ctx.fillStyle = COLORS.deskWoodDark;
  roundRect(ctx, d.x, d.y + 16, d.w, d.h - 16, 6);
  ctx.fill();
  ctx.strokeStyle = '#4a2c12';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Wood grain.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(d.x + 20, d.y + 34 + i * 12);
    ctx.bezierCurveTo(d.x + 180, d.y + 30 + i * 12, d.x + 340, d.y + 38 + i * 12, d.x + d.w - 20, d.y + 34 + i * 12);
    ctx.stroke();
  }
  // A few stacked books on the left end of the desk.
  ctx.fillStyle = '#7a4a7e';
  roundRect(ctx, d.x + 22, d.y - 34, 92, 14, 3);
  ctx.fill();
  ctx.fillStyle = '#2e6b4f';
  roundRect(ctx, d.x + 30, d.y - 48, 78, 14, 3);
  ctx.fill();
  ctx.restore();
}

/** The hanging lamp over the desk, with a warm pool of light. */
function drawLamp(ctx, time) {
  const l = GEOMETRY.lamp;
  const flicker = 0.5 + 0.05 * Math.sin(time * 7) + 0.03 * Math.sin(time * 13);
  ctx.save();
  // Light pool on the desk and wall.
  const glow = ctx.createRadialGradient(l.x, 300, 10, l.x, 300, 330);
  glow.addColorStop(0, `rgba(255, 190, 90, ${flicker.toFixed(2)})`);
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(l.x - 330, 60, 660, 500);
  // Cord.
  ctx.strokeStyle = '#1d1208';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(l.x, l.y);
  ctx.lineTo(l.x, 150);
  ctx.stroke();
  // Shade.
  ctx.fillStyle = '#2e6b4f';
  ctx.beginPath();
  ctx.moveTo(l.x - 58, 196);
  ctx.lineTo(l.x + 58, 196);
  ctx.lineTo(l.x + 34, 150);
  ctx.lineTo(l.x - 34, 150);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1d4028';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Bulb.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(l.x, 206, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Milo — an orange tabby cat librarian: round glasses, green scarf, sitting on the desk. */
function drawMilo(ctx, state, time) {
  const m = GEOMETRY.milo;
  const cx = m.x + m.w / 2; // 560
  const breathe = Math.sin(time * 1.6) * 2;
  ctx.save();
  // Tail, curled on the desk.
  ctx.strokeStyle = COLORS.miloOrange;
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 62, 446);
  ctx.quadraticCurveTo(cx - 108, 452, cx - 96, 420);
  ctx.stroke();
  ctx.strokeStyle = COLORS.miloOrangeDark;
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(cx - 100, 434);
  ctx.quadraticCurveTo(cx - 108, 452, cx - 96, 420);
  ctx.stroke();
  // Body (sitting, front paws together).
  ctx.fillStyle = COLORS.miloOrange;
  ctx.beginPath();
  ctx.ellipse(cx, 420 + breathe * 0.4, 62, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly patch.
  ctx.fillStyle = COLORS.miloCream;
  ctx.beginPath();
  ctx.ellipse(cx, 428, 34, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tabby stripes on the body.
  ctx.strokeStyle = COLORS.miloOrangeDark;
  ctx.lineWidth = 5;
  for (const dx of [-34, -12, 12, 34]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, 392);
    ctx.lineTo(cx + dx - 4, 408);
    ctx.stroke();
  }
  // Front paws.
  ctx.fillStyle = COLORS.miloCream;
  ctx.beginPath();
  ctx.ellipse(cx - 16, 452, 13, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 16, 452, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = COLORS.miloOrange;
  ctx.beginPath();
  ctx.arc(cx, 352, 50, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(cx - 40, 322);
  ctx.lineTo(cx - 48, 288);
  ctx.lineTo(cx - 14, 308);
  ctx.closePath();
  ctx.moveTo(cx + 40, 322);
  ctx.lineTo(cx + 48, 288);
  ctx.lineTo(cx + 14, 308);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7c9a0';
  ctx.beginPath();
  ctx.moveTo(cx - 38, 318);
  ctx.lineTo(cx - 42, 298);
  ctx.lineTo(cx - 22, 310);
  ctx.closePath();
  ctx.moveTo(cx + 38, 318);
  ctx.lineTo(cx + 42, 298);
  ctx.lineTo(cx + 22, 310);
  ctx.closePath();
  ctx.fill();
  // Forehead stripes.
  ctx.strokeStyle = COLORS.miloOrangeDark;
  ctx.lineWidth = 4;
  for (const dx of [-16, 0, 16]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, 306);
    ctx.lineTo(cx + dx, 320);
    ctx.stroke();
  }
  // Tiny round glasses.
  ctx.strokeStyle = '#2b1d12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx - 21, 350, 15, 0, Math.PI * 2);
  ctx.arc(cx + 21, 350, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 6, 350);
  ctx.lineTo(cx + 6, 350);
  ctx.moveTo(cx - 36, 348);
  ctx.lineTo(cx - 48, 342);
  ctx.moveTo(cx + 36, 348);
  ctx.lineTo(cx + 48, 342);
  ctx.stroke();
  // Eyes behind the glasses (happy closed arcs when won, open otherwise).
  ctx.fillStyle = '#1d2b33';
  if (state.won) {
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx - 21, 352, 8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(cx + 21, 352, 8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx - 21, 350, 4, 0, Math.PI * 2);
    ctx.arc(cx + 21, 350, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Nose + mouth.
  ctx.fillStyle = '#c96f6f';
  ctx.beginPath();
  ctx.moveTo(cx - 6, 368);
  ctx.lineTo(cx + 6, 368);
  ctx.lineTo(cx, 375);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a3a1e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, 375);
  ctx.quadraticCurveTo(cx - 8, 384, cx - 14, 380);
  ctx.moveTo(cx, 375);
  ctx.quadraticCurveTo(cx + 8, 384, cx + 14, 380);
  ctx.stroke();
  // Whiskers.
  ctx.strokeStyle = 'rgba(255, 240, 210, 0.8)';
  ctx.lineWidth = 1.5;
  for (const side of [-1, 1]) {
    for (const dy of [-4, 2, 8]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 30, 366 + dy);
      ctx.lineTo(cx + side * 52, 362 + dy);
      ctx.stroke();
    }
  }
  // Green scarf around the neck.
  ctx.fillStyle = COLORS.scarfGreen;
  roundRect(ctx, cx - 46, 388, 92, 18, 9);
  ctx.fill();
  ctx.fillStyle = COLORS.scarfGreenDark;
  roundRect(ctx, cx - 46, 388, 92, 7, 4);
  ctx.fill();
  // Scarf tail, fluttering slightly.
  const flutter = Math.sin(time * 2.2) * 3;
  ctx.fillStyle = COLORS.scarfGreen;
  ctx.beginPath();
  ctx.moveTo(cx + 18, 402);
  ctx.lineTo(cx + 34, 402);
  ctx.lineTo(cx + 30 + flutter, 434);
  ctx.lineTo(cx + 12, 434);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The teapot on the desk — lifted (raised + tilted) once the key is found. */
function drawTeapot(ctx, state) {
  const t = GEOMETRY.teapot;
  const lift = state.keyFound ? -26 : 0;
  const tilt = state.keyFound ? -0.18 : 0;
  ctx.save();
  ctx.translate(t.x + t.w / 2, t.y + t.h / 2 + lift);
  ctx.rotate(tilt);
  // Body.
  ctx.fillStyle = '#8a6a3b';
  ctx.beginPath();
  ctx.ellipse(0, 8, 46, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8844e';
  ctx.beginPath();
  ctx.ellipse(-6, 0, 38, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lid + knob.
  ctx.fillStyle = '#6b4a22';
  ctx.beginPath();
  ctx.ellipse(0, -20, 24, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(0, -28, 6, 0, Math.PI * 2);
  ctx.fill();
  // Spout.
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.quadraticCurveTo(-62, -14, -58, -30);
  ctx.stroke();
  // Handle.
  ctx.beginPath();
  ctx.moveTo(42, -12);
  ctx.quadraticCurveTo(62, -2, 44, 16);
  ctx.stroke();
  // Steam curls while the tea is still warm (before the key is found).
  if (!state.keyFound) {
    ctx.strokeStyle = 'rgba(255, 244, 220, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, -34);
    ctx.quadraticCurveTo(-14, -48, -6, -58);
    ctx.moveTo(10, -34);
    ctx.quadraticCurveTo(16, -46, 8, -56);
    ctx.stroke();
  }
  ctx.restore();
  // The brass key, revealed under the teapot once lifted.
  if (state.keyFound && !state.drawerOpen) {
    drawKey(ctx, t.x + t.w / 2, t.y + t.h + 2, 0.9);
  }
}

/** The locked drawer on the desk front — keyhole, then open with a dark gap. */
function drawDrawer(ctx, state) {
  const d = GEOMETRY.drawer;
  ctx.save();
  if (state.drawerOpen) {
    // Open drawer: dark inside, pulled-out front below.
    ctx.fillStyle = '#160d05';
    roundRect(ctx, d.x, d.y, d.w, d.h, 6);
    ctx.fill();
    ctx.fillStyle = COLORS.deskWood;
    roundRect(ctx, d.x + 6, d.y + d.h - 6, d.w - 12, 22, 5);
    ctx.fill();
    ctx.strokeStyle = '#4a2c12';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.fillStyle = '#8a5a30';
    roundRect(ctx, d.x, d.y, d.w, d.h, 6);
    ctx.fill();
    ctx.strokeStyle = '#4a2c12';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Keyhole.
    ctx.fillStyle = '#1d1208';
    ctx.beginPath();
    ctx.arc(d.x + d.w / 2, d.y + d.h / 2 - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(d.x + d.w / 2 - 3, d.y + d.h / 2);
    ctx.lineTo(d.x + d.w / 2 + 3, d.y + d.h / 2);
    ctx.lineTo(d.x + d.w / 2, d.y + d.h / 2 + 12);
    ctx.closePath();
    ctx.fill();
    // Little brass knob.
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(d.x + d.w / 2, d.y + d.h / 2 + 2, 3, 0, Math.PI * 2);
    ctx.fill();
    // "LOCKED" tag while locked.
    ctx.fillStyle = '#f7ead0';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('LOCKED', d.x + d.w / 2, d.y + d.h - 8);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

/** The golden book, glowing on the desk once the drawer is opened. */
function drawGoldenBook(ctx, state) {
  const x = 800;
  const y = 420;
  const pulse = 0.5 + 0.3 * Math.sin(state.time * 3);
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 90);
  glow.addColorStop(0, `rgba(255, 214, 110, ${pulse.toFixed(2)})`);
  glow.addColorStop(1, 'rgba(255, 214, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 90, y - 90, 180, 180);
  // Cover.
  ctx.fillStyle = COLORS.goldDeep;
  roundRect(ctx, x - 52, y - 34, 104, 68, 6);
  ctx.fill();
  ctx.fillStyle = COLORS.gold;
  roundRect(ctx, x - 46, y - 28, 92, 56, 4);
  ctx.fill();
  // Pages.
  ctx.fillStyle = '#fff8e8';
  ctx.fillRect(x - 40, y - 22, 80, 44);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 34, y - 14 + i * 9);
    ctx.lineTo(x + 34, y - 14 + i * 9);
    ctx.stroke();
  }
  // Star emblem on the cover.
  ctx.fillStyle = COLORS.goldDeep;
  drawStar(ctx, x, y, 5, 16, 7);
  ctx.restore();
}

/** A five-pointed star path, filled by the caller. */
function drawStar(ctx, cx, cy, spikes, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / spikes - Math.PI / 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}
