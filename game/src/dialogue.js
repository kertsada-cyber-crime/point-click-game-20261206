// Dialogue lives at the TOP of the screen, never over the characters or the
// hotspots. Bram remembers what you have done: his lines change in three
// stages — before you speak, after he gives you the oil, and after the light
// returns. Each conversation offers three replies; the letter reads in the
// same panel.

import { playClick } from './sound.js';

export const DIALOGUE = { x: 90, y: 16, w: 1100, minH: 118 };

export function bramStage(g) {
  if (g.flags.lampLit) return 2;
  if (g.flags.talked >= 1) return 1;
  return 0;
}

// Open Bram's conversation at the right stage. Returns the dialogue object.
export function openBramDialogue(g) {
  const stage = bramStage(g);
  if (stage === 0) {
    return {
      speaker: 'BRAM — fisherman of Gull Rock',
      text: '“Well. The keeper’s girl, come home in a storm. Your grandma kept this light forty winters, Mira — and tonight it’s dead, the lamp-room door’s locked, and there’s a ship out there feeling for the rocks.”',
      choices: [
        { label: '“The lamp is dead? What happened?”', run: (gg) => askLamp(gg) },
        { label: '“Is that ship in danger?”', run: (gg) => askShip(gg) },
        { label: '“Do you have any lamp oil?”', run: (gg) => askOil(gg) },
      ],
    };
  }
  if (stage === 1) {
    return {
      speaker: 'BRAM — fisherman of Gull Rock',
      text: '“Oil’s in your pocket now, girl. Read your grandma’s letter — she wrote down how the lamp likes to be woken. The storm lantern’s hanging on the pier post, if you’ve a use for it.”',
      choices: [
        { label: '“Where does the oil go?”', run: (gg) => askOilWhere(gg) },
        { label: '“Tell me about Grandma Ada.”', run: (gg) => askGrandma(gg) },
        { label: '“I’ll light the lamp. (Leave)”', run: (gg) => closeDialogue(gg) },
      ],
    };
  }
  return {
    speaker: 'BRAM — fisherman of Gull Rock',
    text: '“Look at her burn! Forty winters your grandma kept that light, and tonight you did. The ship’s turning for the harbour, Mira. Gull Rock remembers its keepers.”',
    choices: [
      { label: '“We did it, Bram.”', run: (gg) => closeDialogue(gg) },
      { label: '“Will you tell Grandma?”', run: (gg) => askTellGrandma(gg) },
      { label: '“The light stays lit. (Leave)”', run: (gg) => closeDialogue(gg) },
    ],
  };
}

function askLamp(g) {
  g.dialogue = {
    speaker: 'BRAM — fisherman of Gull Rock',
    text: '“Wind took the flame just after dusk, and the wick’s gone cold. A lamp like that drinks oil and fears the wind — that’s what your grandma always said. There’s a brazier on the rocks, sheltered. Light your lantern there.”',
    choices: [
      { label: '“Do you have any lamp oil?”', run: (gg) => askOil(gg) },
      { label: '“Where’s the lantern?”', run: (gg) => askLantern(gg) },
      { label: '“I’ll get the light back. (Leave)”', run: (gg) => closeDialogue(gg) },
    ],
  };
}

function askShip(g) {
  g.dialogue = {
    speaker: 'BRAM — fisherman of Gull Rock',
    text: '“The Gull’s Rest’s sister ship, out of the north. She’s feeling her way in by the rocks, and without our light she’ll find them the hard way. You’ve got maybe an hour of tide, girl.”',
    choices: [
      { label: '“The lamp is dead? What happened?”', run: (gg) => askLamp(gg) },
      { label: '“Do you have any lamp oil?”', run: (gg) => askOil(gg) },
      { label: '“I’ll get the light back. (Leave)”', run: (gg) => closeDialogue(gg) },
    ],
  };
}

function askOil(g) {
  if (!g.inventory.includes('oil-can')) g.inventory.push('oil-can');
  g.flags.talked = 1;
  g.toast = 'Bram presses a battered oil can into your hands.';
  g.dialogue = {
    speaker: 'BRAM — fisherman of Gull Rock',
    text: '“Take it — half full, and it’s yours. Pour it slow into the storm lantern, mind, and light it at the brazier, out of the wind. The lamp-room key’s the brass one your grandma left you.”',
    choices: [
      { label: '“Where’s the lantern?”', run: (gg) => askLantern(gg) },
      { label: '“Tell me about Grandma Ada.”', run: (gg) => askGrandma(gg) },
      { label: '“Thank you, Bram. (Leave)”', run: (gg) => closeDialogue(gg) },
    ],
  };
}

function askLantern(g) {
  g.dialogue = {
    speaker: 'BRAM — fisherman of Gull Rock',
    text: '“Hanging on the pier post, where it always hangs. Storm lantern, built for weather — but its wick is dry as bone. Oil first, then flame at the brazier. Don’t try to light it in the open wind, or you’ll only curse.”',
    choices: [
      { label: '“Do you have any lamp oil?”', run: (gg) => askOil(gg) },
      { label: '“I’ll light the lamp. (Leave)”', run: (gg) => closeDialogue(gg) },
      { label: '“Tell me about Grandma Ada.”', run: (gg) => askGrandma(gg) },
    ],
  };
}

function askOilWhere(g) {
  g.dialogue = {
    speaker: 'BRAM — fisherman of Gull Rock',
    text: '“Into the lantern, girl, not the lamp — the great lamp drinks through its own wick, once it’s lit. Your lantern’s the match that wakes it. Pour slow. A drowned wick lights for nobody.”',
    choices: [
      { label: '“Tell me about Grandma Ada.”', run: (gg) => askGrandma(gg) },
      { label: '“I’ll light the lamp. (Leave)”', run: (gg) => closeDialogue(gg) },
      { label: '“Where’s the lantern?”', run: (gg) => askLantern(gg) },
    ],
  };
}

function askGrandma(g) {
  g.flags.letterHint = true;
  g.dialogue = {
    speaker: 'BRAM — fisherman of Gull Rock',
    text: '“Ada kept this light forty winters and never once let it go dark. She used to say: the lamp drinks oil, and the wick fears the wind. She wrote it down for you, in that letter you carry. Read it, girl — it’s her voice, not mine.”',
    choices: [
      { label: '“I’ll read it. (Leave)”', run: (gg) => closeDialogue(gg) },
      { label: '“Where’s the lantern?”', run: (gg) => askLantern(gg) },
      { label: '“Do you have any lamp oil?”', run: (gg) => askOil(gg) },
    ],
  };
}

function askTellGrandma(g) {
  g.dialogue = {
    speaker: 'BRAM — fisherman of Gull Rock',
    text: '“She’ll know. The light’s back on her rock — that’s telling enough. Now go on up and see her lamp burn, girl. You’ve earned the climb.”',
    choices: [
      { label: '“We did it, Bram.”', run: (gg) => closeDialogue(gg) },
      { label: '“The light stays lit. (Leave)”', run: (gg) => closeDialogue(gg) },
    ],
  };
}

export function openLetter(g) {
  g.flags.letterRead = true;
  return {
    speaker: 'GRANDMOTHER ADA’S LETTER — read by lamplight, once',
    text: '“My dearest Mira — if the light ever goes out, do not be afraid. The lamp drinks oil, and the wick fears the wind. Oil the storm lantern, light it where the brazier shelters it from the gale, and carry that small flame up into the dark. The great lamp will remember how to burn. — Ada”',
    choices: [
      { label: '“Fold the letter away. (Close)”', run: (gg) => closeDialogue(gg) },
    ],
  };
}

export function closeDialogue(g) {
  g.dialogue = null;
  playClick();
}

// ---- rendering: the dialogue panel at the top of the screen ----

export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawDialogue(ctx, g) {
  const d = g.dialogue;
  if (!d) return;
  const { x, y, w } = DIALOGUE;
  ctx.font = '17px Georgia, serif';
  const textLines = wrapText(ctx, d.text, w - 56);
  const choiceH = 34;
  const h = 52 + textLines.length * 24 + d.choices.length * (choiceH + 6) + 18;

  ctx.fillStyle = 'rgba(12, 15, 30, 0.94)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = 'rgba(217, 164, 65, 0.16)';
  ctx.fillRect(x, y, w, 30);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f7d98d';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(d.speaker, x + 18, y + 16);

  ctx.fillStyle = '#e8e0cc';
  ctx.font = '17px Georgia, serif';
  textLines.forEach((line, i) => {
    ctx.fillText(line, x + 28, y + 52 + i * 24);
  });

  // The reply choices, numbered 1–3 for the keyboard.
  d.choiceRects = [];
  d.choices.forEach((c, i) => {
    const cy = y + 52 + textLines.length * 24 + 8 + i * (choiceH + 6);
    const hovered = g.hover === `choice:${i}`;
    ctx.fillStyle = hovered ? 'rgba(217, 164, 65, 0.3)' : 'rgba(40, 48, 74, 0.8)';
    ctx.fillRect(x + 28, cy, w - 56, choiceH);
    ctx.strokeStyle = hovered ? '#d9a441' : 'rgba(139, 148, 173, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 28, cy, w - 56, choiceH);
    ctx.fillStyle = hovered ? '#ffe9a8' : '#c8d0e4';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(`${i + 1}.  ${c.label}`, x + 40, cy + choiceH / 2 + 1);
    d.choiceRects.push({ x: x + 28, y: cy, w: w - 56, h: choiceH });
  });
}

export function dialogueHit(g, x, y) {
  const d = g.dialogue;
  if (!d || !d.choiceRects) return -1;
  for (let i = 0; i < d.choiceRects.length; i++) {
    const r = d.choiceRects[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}
