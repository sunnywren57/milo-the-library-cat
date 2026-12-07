// input.js — mouse and keyboard: hover tracking, clicks on hotspots and
// inventory slots, Tab to cycle hotspots, Enter to use, 1/2 to pick an item,
// Esc to close the dialogue back to the opening line.

import { hotspotAt, activateHotspot, HOTSPOTS } from './hotspots.js';
import { itemAt, selectItem } from './inventory.js';
import { say } from './dialogue.js';
import { LINES } from './config.js';
import { resetState } from './state.js';

/**
 * Wire the canvas up. `game` carries the live state and the actions main.js
 * provides. Returns an object the main loop reads each frame (hover, mouse).
 */
export function attachInput(canvas, game) {
  const input = { hover: null, mouseX: -1, mouseY: -1 };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.hover = hotspotAt(p.x, p.y);
    canvas.style.cursor = input.hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    input.hover = null;
    input.mouseX = -1;
    input.mouseY = -1;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    const s = game.state;

    // The win screen's Play again button eats the click first.
    if (s.won && game.winButtonRect) {
      const b = game.winButtonRect;
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        resetState();
        game.blip('click');
        return;
      }
    }

    // Inventory slots.
    const item = itemAt(s, p.x, p.y);
    if (item) {
      selectItem(s, s.selected === item ? null : item);
      game.blip('click');
      return;
    }

    // Hotspots.
    const hot = hotspotAt(p.x, p.y);
    if (hot) {
      s.focusIndex = HOTSPOTS.indexOf(hot);
      activateHotspot(hot.id, game);
    }
  });

  window.addEventListener('keydown', (event) => {
    const s = game.state;
    if (event.key === 'Tab') {
      event.preventDefault();
      s.focusIndex = (s.focusIndex + 1) % HOTSPOTS.length;
      game.blip('click');
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (s.won) {
        resetState();
        game.blip('click');
        return;
      }
      if (s.focusIndex >= 0 && s.focusIndex < HOTSPOTS.length) {
        event.preventDefault();
        activateHotspot(HOTSPOTS[s.focusIndex].id, game);
      }
    } else if (event.key === '1') {
      selectItem(s, s.selected === 'fish' ? null : 'fish');
      game.blip('click');
    } else if (event.key === '2') {
      selectItem(s, s.selected === 'key' ? null : 'key');
      game.blip('click');
    } else if (event.key === 'Escape') {
      s.selected = null;
      say(s, LINES.opening, 'Milo');
    }
  });

  return input;
}
