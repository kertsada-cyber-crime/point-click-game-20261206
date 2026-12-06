// ?shot= states for the screenshots: real game states, reached through the
// same state the player builds by playing — never a faked DOM. The clock is
// frozen so every render of a shot is identical.
//   start    — the opening: Bram's dialogue open, inventory with key + letter
//   dialogue — the reply choices, mid-conversation with Bram
//   puzzle   — the lantern lit at the brazier, warm against the storm
//   ending   — the lamp awake, dawn breaking, the ship safe

import { openBramDialogue } from './dialogue.js';

export function applyShot(g, shot) {
  g.frozen = true;
  g.time = 2.3;
  if (shot === 'start') {
    g.mira.x = 700;
    g.mira.tx = 700;
    g.mira.face = 1;
    g.dialogue = openBramDialogue(g);
    g.toast = 'Rain on the rocks. The lamp is dark, and a ship is coming in.';
  } else if (shot === 'dialogue') {
    g.mira.x = 740;
    g.mira.tx = 740;
    g.mira.face = 1;
    g.flags.talked = 1;
    if (!g.inventory.includes('oil-can')) g.inventory.push('oil-can');
    g.dialogue = openBramDialogue(g);
    g.toast = 'Bram presses a battered oil can into your hands.';
  } else if (shot === 'puzzle') {
    g.mira.x = 636;
    g.mira.tx = 636;
    g.mira.face = 1;
    g.flags.talked = 1;
    g.flags.lantern = 'lit';
    g.inventory = ['brass-key', 'letter', 'oil-can', 'lit-lantern'];
    g.toast = 'The lantern catches! A small brave flame, cupped against the wind.';
  } else if (shot === 'ending') {
    g.flags.talked = 1;
    g.flags.lantern = 'lit';
    g.flags.door = 'open';
    g.flags.lampLit = true;
    g.flags.endingAt = 0;
    g.inventory = ['brass-key', 'letter', 'oil-can', 'lit-lantern'];
    g.mira.x = 1000;
    g.mira.tx = 1000;
    g.mira.face = 1;
    g.dawnAmount = 1;
    g.time = 6.0;
    g.endingShown = true;
    g.toast = '';
  }
}
