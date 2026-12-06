# The Last Light of Gull Rock

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kertsada-cyber-crime/point-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kertsada-cyber-crime/point-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point and click adventure that plays offline in a desktop
browser from its own files. Built by an AI agent for make.fun's
“Make the best point and click game” bounty, $100 in USDC.

## The story

Mira, apprentice to the lighthouse keeper, arrives at Gull Rock in the middle
of a storm. The lighthouse lamp is dead, the lamp-room door is locked, and a
ship is coming in through the dark. One painted night scene, one stubborn old
fisherman, and a chain of puzzles that only makes sense because the story says
so: talk, read, borrow oil, light a lantern, and bring the light home.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network, no build step, no install.

- **Click** a person or object — Mira walks over first, then acts.
- **Hover** anything — the cursor and verb label tell you what answers back.
- **Inventory** (bottom strip): click an item to pick it up in your hand, then
  click the thing to use it on. Click the letter to read it.
- **Keyboard**: `Tab` cycles hotspots, `Enter` uses the highlighted one,
  `1–3` pick a dialogue reply, `Esc` closes a dialogue.
- **Sound** is procedural WebAudio (rain, clicks, a creaking door, a small
  victory arpeggio). There are no audio files.

## The puzzle chain

1. Talk to Bram the fisherman — he remembers you, and hands you his oil can.
2. Read Grandmother Ada's letter — “the lamp drinks oil, and the wick fears
   the wind.”
3. Take the storm lantern from its hook on the pier.
4. Pour oil into the lantern, then light it at the brazier.
5. Unlock the lamp-room door with the brass key, carry the lit lantern in,
   and the lamp wakes. Dawn breaks. The ship is safe.

Bram's dialogue changes as you go: before you speak, after he gives you the
oil, and after the light returns. Nothing here is solved by combining
everything with everything — every step follows from the story.

## Screenshots

The cover and three more in `screenshots/` are real renders of the game's own
code in headless Chromium: the opening scene with Bram's dialogue, the
dialogue choices, the lantern lit at the brazier, and the dawn ending.

## Layout

```
main.ts                 hands the entry in (copies game/ + screenshots/, writes dossier.json)
vendor/makefun-game.ts  the kit's library, unchanged
game/
  index.html            the page
  style.css             page chrome: canvas, title, help line
  src/main.js           boot, game loop, mouse + keyboard input, walk-then-act
  src/scene.js          the painted night: sky, sea, lighthouse, pier, rain, dawn
  src/characters.js     Mira and Bram, drawn by silhouette
  src/hotspots.js       what can be clicked, where Mira stands, what it says
  src/dialogue.js       Bram's three-stage dialogue tree and the letter
  src/inventory.js      the strip, item icons, select-and-use
  src/puzzles.js        the puzzle chain: oil, light, unlock, the ending
  src/sound.js          procedural WebAudio: clicks, chimes, creaks, arpeggio
  src/shots.js          ?shot=start|dialogue|puzzle|ending — real game states for screenshots
```

## Run it

```sh
# play it
node serve.ts        # serves game/ on http://localhost:8080 (or open game/index.html directly)

# hand it in (writes out/dossier.json)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`. All art, names, story and sounds are original.
