// dialogue.js — the dialogue box at the bottom of the screen: what Milo (or
// the narrator) is saying right now, and how the text is wrapped to fit.

import { COLORS, DIALOGUE_BOX } from './config.js';

/** Show a line in the dialogue box. `speaker` is 'Milo' or 'Narrator'. */
export function say(state, text, speaker = 'Milo') {
  state.dialogue = text;
  state.dialogueSpeaker = speaker;
}

/** Wrap text to fit a pixel width, using the canvas font already set. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** Draw the dialogue box: parchment panel, speaker tag, wrapped line. */
export function drawDialogue(ctx, state) {
  const b = DIALOGUE_BOX;
  // Panel.
  ctx.save();
  ctx.fillStyle = COLORS.parchment;
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 3;
  roundRect(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.parchmentDark;
  roundRect(ctx, b.x + 6, b.y + 6, b.w - 12, b.h - 12, 10);
  ctx.fill();

  // Speaker tag.
  const speaker = state.dialogueSpeaker;
  ctx.font = 'bold 20px Georgia, serif';
  const tagW = ctx.measureText(speaker).width + 28;
  ctx.fillStyle = speaker === 'Milo' ? COLORS.scarfGreen : '#6b4423';
  roundRect(ctx, b.x + 18, b.y - 14, tagW, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#fff8e8';
  ctx.textBaseline = 'middle';
  ctx.fillText(speaker, b.x + 32, b.y + 2);

  // The line itself, wrapped to the panel.
  ctx.fillStyle = COLORS.ink;
  ctx.font = '24px Georgia, serif';
  ctx.textBaseline = 'alphabetic';
  const lines = wrapText(ctx, state.dialogue, b.w - 72);
  const lineHeight = 30;
  const startY = b.y + (b.h - lines.length * lineHeight) / 2 + 22;
  lines.forEach((line, i) => {
    ctx.fillText(line, b.x + 36, startY + i * lineHeight);
  });
  ctx.restore();
}

/** A rounded rectangle path (no fill/stroke — the caller decides). */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
