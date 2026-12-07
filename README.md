# milo-the-library-cat
[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/sunnywren57/milo-the-library-cat/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/sunnywren57/milo-the-library-cat/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Milo the Library Cat — a lost-book mystery. Milo, an orange tabby cat
librarian with tiny round glasses and a green scarf, sits on the desk of a
cozy old library at dusk. The golden book is missing, and the library closes
soon. Search the tall bookshelf for a clue, peek out the moonlit window,
lift the teapot to find a brass key, unlock the desk drawer, and give Milo
his fish snack to celebrate. A complete point-and-click game: three glowing
hotspots, dialogue, and an inventory strip with a brass key and a fish snack.
Painted with plain Canvas 2D — no images, no libraries, no network requests.

## Run it

Serve `game/` with any static server, then open it in a desktop browser:

```sh
cd game
python3 -m http.server 8000
# open http://localhost:8000
```

or `npx serve game`. Mouse and keyboard both work: Tab cycles hotspots,
Enter uses one, 1/2 select inventory items, Esc closes the dialogue.

## Build the entry

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
into the output directory and writes `dossier.json` with the vendored
make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
