// hotspots.js — the clickable things in the library: where they are, what
// they look like when they glow, and what happens when the player uses them.
// This file holds the whole game flow: clue → key → drawer → book → fish → win.

import { COLORS, LINES } from './config.js';
import { GEOMETRY } from './scene.js';
import { say } from './dialogue.js';
import { roundRect } from './dialogue.js';
import { hasKey, hasFish } from './state.js';

/** Every clickable spot: id, label, rectangle, and when it glows. */
export const HOTSPOTS = [
  { id: 'bookshelf', label: 'Tall Bookshelf', rect: GEOMETRY.shelf, glow: () => true },
  { id: 'window', label: 'Window', rect: GEOMETRY.window, glow: () => true },
  { id: 'teapot', label: 'Teapot', rect: GEOMETRY.teapot, glow: (s) => !s.keyFound },
  {
    id: 'drawer',
    label: 'Locked Drawer',
    rect: GEOMETRY.drawer,
    glow: (s) => hasKey(s) && !s.drawerOpen,
  },
  { id: 'milo', label: 'Milo', rect: GEOMETRY.milo, glow: (s) => s.bookFound && !s.won },
];

/** The hotspot under a canvas point, or null. Later entries win ties. */
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const r = HOTSPOTS[i].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return HOTSPOTS[i];
  }
  return null;
}

/** What happens when the player activates a hotspot. `game` carries the
 *  live state plus the small actions main.js provides (say, blip, win). */
export function activateHotspot(id, game) {
  const s = game.state;
  switch (id) {
    case 'bookshelf': {
      if (!s.bookshelfClue) {
        s.bookshelfClue = true;
        say(s, LINES.bookshelfClue, 'Narrator');
      } else {
        say(s, LINES.bookshelfAgain, 'Narrator');
      }
      game.blip('paper');
      break;
    }
    case 'window': {
      if (!s.windowHint) {
        s.windowHint = true;
        say(s, LINES.windowHint, 'Narrator');
      } else {
        say(s, LINES.windowAgain, 'Narrator');
      }
      game.blip('chirp');
      break;
    }
    case 'teapot': {
      if (!s.keyFound) {
        s.keyFound = true;
        s.inventory.push('key');
        say(s, LINES.teapotKey, 'Narrator');
        game.blip('key');
      } else {
        say(s, LINES.teapotAgain, 'Narrator');
        game.blip('click');
      }
      break;
    }
    case 'drawer': {
      if (s.drawerOpen) {
        say(s, LINES.drawerAgain, 'Narrator');
        game.blip('click');
      } else if (hasKey(s)) {
        s.drawerOpen = true;
        s.bookFound = true;
        s.selected = null;
        say(s, LINES.drawerOpen, 'Narrator');
        game.blip('unlock');
      } else {
        say(s, LINES.drawerLocked, 'Narrator');
        game.blip('locked');
      }
      break;
    }
    case 'milo': {
      if (s.won) {
        say(s, LINES.miloWin, 'Milo');
        game.blip('purr');
      } else if (s.selected === 'fish' && hasFish(s)) {
        if (s.bookFound) {
          s.won = true;
          s.selected = null;
          say(s, LINES.miloWin, 'Milo');
          game.blip('win');
          game.onWin();
        } else {
          say(s, LINES.miloNotYet, 'Milo');
          game.blip('purr');
        }
      } else {
        say(s, LINES.miloHungry, 'Milo');
        game.blip('purr');
      }
      break;
    }
    default:
      break;
  }
}

/** Draw the pulsing glow rings around hotspots that want attention. */
export function drawHotspotGlows(ctx, state, time) {
  for (const h of HOTSPOTS) {
    if (!h.glow(state)) continue;
    const r = h.rect;
    const pulse = 0.35 + 0.3 * Math.sin(time * 2.6);
    ctx.save();
    ctx.strokeStyle = `rgba(255, 214, 110, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -time * 24;
    roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    // A small sparkle at the hotspot's top corner.
    const sx = r.x + r.w - 14;
    const sy = r.y + 14;
    ctx.fillStyle = `rgba(255, 240, 180, ${(0.5 + pulse).toFixed(2)})`;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 8);
    ctx.quadraticCurveTo(sx + 2, sy - 2, sx + 8, sy);
    ctx.quadraticCurveTo(sx + 2, sy + 2, sx, sy + 8);
    ctx.quadraticCurveTo(sx - 2, sy + 2, sx - 8, sy);
    ctx.quadraticCurveTo(sx - 2, sy - 2, sx, sy - 8);
    ctx.fill();
    ctx.restore();
  }
}

/** Draw the keyboard-focus ring around the focused hotspot, if any. */
export function drawFocusRing(ctx, state) {
  if (state.focusIndex < 0 || state.focusIndex >= HOTSPOTS.length) return;
  const r = HOTSPOTS[state.focusIndex].rect;
  ctx.save();
  ctx.strokeStyle = '#fff2c0';
  ctx.lineWidth = 4;
  roundRect(ctx, r.x - 10, r.y - 10, r.w + 20, r.h + 20, 14);
  ctx.stroke();
  ctx.restore();
}

/** Draw a small tooltip naming the hovered hotspot, near the cursor. */
export function drawTooltip(ctx, hotspot, mx, my) {
  if (!hotspot) return;
  ctx.save();
  ctx.font = 'bold 17px Georgia, serif';
  const w = ctx.measureText(hotspot.label).width + 24;
  let x = Math.min(Math.max(mx + 16, 8), 1280 - w - 8);
  let y = Math.min(Math.max(my - 34, 56), 800 - 40);
  ctx.fillStyle = 'rgba(30, 18, 8, 0.92)';
  roundRect(ctx, x, y, w, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.textBaseline = 'middle';
  ctx.fillText(hotspot.label, x + 12, y + 15);
  ctx.restore();
}
