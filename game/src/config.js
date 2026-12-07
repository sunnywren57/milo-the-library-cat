// config.js — fixed numbers, colours and all the game's text in one place.
// Nothing here changes while the game runs; state.js holds the moving parts.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Layout bands (y coordinates on the 1280x800 canvas).
export const TOP_BAR = { x: 0, y: 0, w: 1280, h: 52 };
export const SCENE = { x: 0, y: 52, w: 1280, h: 508 };
export const DIALOGUE_BOX = { x: 24, y: 566, w: 1232, h: 102 };
export const INVENTORY_BAR = { x: 24, y: 674, w: 1232, h: 118 };

// Warm dusk-library palette.
export const COLORS = {
  wallTop: '#5a3d24',
  wallBottom: '#3c2716',
  floor: '#2e1c10',
  shelfWood: '#6b4423',
  shelfWoodDark: '#4e3018',
  deskWood: '#7a4e28',
  deskWoodDark: '#5d3a1c',
  parchment: '#f7ead0',
  parchmentDark: '#e8d5ae',
  ink: '#2b1d12',
  gold: '#f2c14e',
  goldDeep: '#c9922e',
  lampGlow: 'rgba(255, 190, 90, 0.55)',
  hotspotGlow: 'rgba(255, 214, 110, 0.9)',
  miloOrange: '#e8913a',
  miloOrangeDark: '#c96f1e',
  miloCream: '#fbe3c0',
  scarfGreen: '#3f7d4e',
  scarfGreenDark: '#2c5a37',
};

export const TITLE = 'Milo the Library Cat';
export const SUBTITLE = 'a lost-book mystery';

// Every line the game can say, keyed so the flow in hotspots.js reads plainly.
export const LINES = {
  opening: 'Mrrp! The golden book is missing — help me find it before the library closes!',
  bookshelfClue:
    'A note tucked between the books: "The golden book was last seen near the desk. Something small and brass may help."',
  bookshelfAgain: 'Row after row of books… but no golden book. The note said to look near the desk.',
  windowHint:
    'Moonlight spills through the window. A little bird on the sill chirps, "Cheep! The teapot looks heavier than usual…"',
  windowAgain: 'The moon is high and the bird has flown off. The teapot, though — the teapot still looks suspicious.',
  teapotKey:
    'You lift the teapot… and there it is! A small brass key, warm from the lamp light. It goes into your pocket.',
  teapotAgain: 'Just an empty teapot now, smelling faintly of chamomile.',
  drawerLocked: 'Locked tight. The little keyhole is just the size of a small brass key…',
  drawerOpen:
    'Click! The brass key turns, the drawer slides open — and there it is, glowing softly: THE GOLDEN BOOK!',
  drawerAgain: 'The drawer stands open and empty. The golden book is safe in your hands now.',
  miloHungry: 'Milo blinks at you. "Mrrp?" He looks hopeful — and a little hungry.',
  miloNotYet: 'Milo sniffs the fish snack, then shakes his head. "Not yet — find the golden book first!"',
  miloWin: 'Milo munches the fish snack with a happy purr. The golden book is safe, and the library can close in peace.',
  winTitle: 'The book is found!',
  winBody: 'Milo purrs happily. The golden book is back on its shelf, the lamp is low, and the library is safe for another night.',
  playAgain: 'Play again',
};

export const OBJECTIVES = {
  start: 'Objective: find the golden book before the library closes.',
  key: 'Objective: use the brass key on the locked drawer.',
  book: 'Objective: give Milo the fish snack to celebrate!',
  won: 'Objective: complete! The golden book is found.',
};

export const HINT_KEYS = 'Tab: cycle hotspots · Enter: use · 1/2: select item · Esc: close';
