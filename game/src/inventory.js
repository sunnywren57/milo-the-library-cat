// inventory.js — the inventory strip at the bottom: the fish snack (always
// there) and the brass key (once found under the teapot). Clicking a slot, or
// pressing 1 / 2, selects that item for use on a hotspot.

import { COLORS, INVENTORY_BAR, HINT_KEYS } from './config.js';
import { roundRect } from './dialogue.js';

export const SLOT_SIZE = 76;
export const SLOT_GAP = 16;
export const SLOT_Y = INVENTORY_BAR.y + 14;
export const SLOT_X0 = 210;

// The two inventory objects, in strip order (1 = fish, 2 = key).
export const ITEMS = [
  { id: 'fish', name: 'Fish snack', key: '1' },
  { id: 'key', name: 'Brass key', key: '2' },
];

/** The on-screen rectangle of an inventory slot, by item id. */
export function slotRect(itemId) {
  const i = ITEMS.findIndex((it) => it.id === itemId);
  return { x: SLOT_X0 + i * (SLOT_SIZE + SLOT_GAP), y: SLOT_Y, w: SLOT_SIZE, h: SLOT_SIZE };
}

/** Which item id (if any) sits under a canvas point, or null. */
export function itemAt(state, x, y) {
  for (const item of ITEMS) {
    const r = slotRect(item.id);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return state.inventory.includes(item.id) ? item.id : null;
    }
  }
  return null;
}

/** Select an item (or null to put it away). Selecting an item you do not own does nothing. */
export function selectItem(state, itemId) {
  if (itemId !== null && !state.inventory.includes(itemId)) return;
  state.selected = itemId;
}

/** Draw the whole inventory bar: label, two slots, key hints on the right. */
export function drawInventory(ctx, state) {
  const bar = INVENTORY_BAR;
  ctx.save();
  // Bar background.
  ctx.fillStyle = '#241608';
  roundRect(ctx, bar.x, bar.y, bar.w, bar.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f7ead0';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Inventory', bar.x + 24, bar.y + bar.h / 2);

  for (const item of ITEMS) {
    const r = slotRect(item.id);
    const owned = state.inventory.includes(item.id);
    const selected = state.selected === item.id;
    // Slot.
    ctx.fillStyle = selected ? '#f2c14e' : owned ? '#4a2f18' : '#2a1a0c';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#fff2c0' : '#8a6a3b';
    ctx.lineWidth = selected ? 4 : 2;
    ctx.stroke();
    if (owned) {
      if (item.id === 'fish') drawFish(ctx, r.x + r.w / 2, r.y + r.h / 2 + 4, 1);
      else drawKey(ctx, r.x + r.w / 2, r.y + r.h / 2, 1);
    } else {
      // Empty slot: a faint question mark.
      ctx.fillStyle = '#6b5236';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', r.x + r.w / 2, r.y + r.h / 2 + 2);
      ctx.textAlign = 'left';
    }
    // Number key + name under the slot.
    ctx.fillStyle = '#d8c49a';
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`${item.key} · ${item.name}`, r.x + r.w / 2, r.y + r.h + 15);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
  }

  // Keyboard hints, right side.
  ctx.fillStyle = '#cbb27f';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(HINT_KEYS, bar.x + bar.w - 24, bar.y + bar.h / 2);
  ctx.textAlign = 'left';
  ctx.restore();
}

/** A little fish snack, drawn at (cx, cy) with a size scale. */
export function drawFish(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  // Body.
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tail.
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(-36, -11);
  ctx.lineTo(-36, 11);
  ctx.closePath();
  ctx.fill();
  // Fin, eye, gills.
  ctx.fillStyle = '#5d8fb0';
  ctx.beginPath();
  ctx.ellipse(2, -11, 9, 5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d2b33';
  ctx.beginPath();
  ctx.arc(15, -3, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5d8fb0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(2, -8);
  ctx.lineTo(2, 8);
  ctx.stroke();
  ctx.restore();
}

/** A small brass key, drawn at (cx, cy) with a size scale. */
export function drawKey(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.strokeStyle = COLORS.gold;
  ctx.fillStyle = COLORS.gold;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  // Bow (ring).
  ctx.beginPath();
  ctx.arc(-14, 0, 10, 0, Math.PI * 2);
  ctx.stroke();
  // Shaft.
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(26, 0);
  ctx.stroke();
  // Teeth.
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(18, 10);
  ctx.moveTo(26, 0);
  ctx.lineTo(26, 10);
  ctx.stroke();
  ctx.restore();
}
