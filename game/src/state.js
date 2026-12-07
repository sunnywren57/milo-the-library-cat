// state.js — the game's moving parts: what the player has found, what is
// open, what is selected, and where the story stands. Everything here can be
// reset to the opening moment with resetState().

import { LINES, OBJECTIVES } from './config.js';

/** A brand-new game state, exactly as the opening scene shows it. */
export function freshState() {
  return {
    // Story flags, in the order the player meets them.
    bookshelfClue: false,
    windowHint: false,
    keyFound: false,
    drawerOpen: false,
    bookFound: false,
    won: false,
    // Inventory: the fish snack is there from the start; the key arrives later.
    inventory: ['fish'],
    selected: null, // 'fish' | 'key' | null
    // Dialogue currently shown in the box at the bottom.
    dialogue: LINES.opening,
    dialogueSpeaker: 'Milo',
    // Keyboard focus: index into the visible hotspot list, -1 for none.
    focusIndex: -1,
    // Time in seconds since the game started (drives the hotspot pulse).
    time: 0,
  };
}

/** The single live state object; main.js owns it and hands it around. */
export const state = freshState();

/** Put the game back to its opening moment (the Play again button uses this). */
export function resetState() {
  const fresh = freshState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}

/** The objective line shown at the top, from how far the player has got. */
export function currentObjective(s = state) {
  if (s.won) return OBJECTIVES.won;
  if (s.bookFound) return OBJECTIVES.book;
  if (s.keyFound) return OBJECTIVES.key;
  return OBJECTIVES.start;
}

/** Whether the brass key is in the player's pocket. */
export function hasKey(s = state) {
  return s.inventory.includes('key');
}

/** Whether the fish snack is still in the player's pocket. */
export function hasFish(s = state) {
  return s.inventory.includes('fish');
}
