// The Last Light of Gull Rock — boot, game loop, input, walk-then-act.
// One painted night scene on a 1280x720 canvas; every module owns one job.

import { W, H, GROUND_Y, drawScene } from './scene.js';
import { drawMira, drawBram, drawHangingLantern } from './characters.js';
import { hotspotList, hotspotAt, drawHotspotMarkers, drawVerbLabel } from './hotspots.js';
import { drawDialogue, dialogueHit, closeDialogue } from './dialogue.js';
import { drawInventory, inventoryHit } from './inventory.js';
import { runHotspotAction, useItemOnItem, useInventoryItem, resetGame } from './puzzles.js';
import { applyShot } from './shots.js';
import { ensureAudio, playClick, playStep } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const selftest = params.get('selftest') === '1';

// The whole game state in one object, passed to every module.
const g = {
  time: 0,
  frozen: false,
  mira: { x: 420, tx: 420, walking: false, face: 1 },
  flags: {
    talked: 0,
    letterRead: false,
    letterHint: false,
    lantern: 'hook',
    door: 'locked',
    lampLit: false,
    endingAt: null,
  },
  inventory: ['brass-key', 'letter'],
  selected: null,
  dialogue: null,
  toast: 'Rain on the rocks. The lamp is dark, and a ship is coming in.',
  toastAt: 0,
  hover: null,
  hoverHotspot: null,
  focusIndex: -1,
  mouse: { x: 0, y: 0 },
  pendingAction: null,
  dawnAmount: 0,
  endingShown: false,
  stepAt: 0,
};

function say(text) {
  statusEl.textContent = text;
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function walkTo(x, action) {
  g.mira.tx = Math.max(40, Math.min(W - 40, x));
  g.mira.face = g.mira.tx >= g.mira.x ? 1 : -1;
  g.mira.walking = true;
  g.pendingAction = action || null;
  g.focusIndex = -1;
}

function update(dt) {
  if (g.frozen) return;
  g.time += dt;

  // Dawn breaks over ~5 seconds once the lamp wakes.
  if (g.flags.lampLit && g.flags.endingAt !== null) {
    g.dawnAmount = Math.min(1, (g.time - g.flags.endingAt) / 5);
    if (g.dawnAmount > 0.55) g.endingShown = true;
  }

  // The narration line fades after a while.
  if (g.toast && g.time - g.toastAt > 6) g.toast = '';

  // Mira walks, then acts — walking and using answer at once.
  const m = g.mira;
  if (m.walking) {
    const dx = m.tx - m.x;
    const speed = 260;
    const step = speed * dt;
    if (Math.abs(dx) <= step) {
      m.x = m.tx;
      m.walking = false;
      if (g.time - g.stepAt > 0.3) {
        playStep();
        g.stepAt = g.time;
      }
      if (g.pendingAction) {
        const action = g.pendingAction;
        g.pendingAction = null;
        runHotspotAction(g, action);
      }
    } else {
      m.x += Math.sign(dx) * step;
      m.face = dx > 0 ? 1 : -1;
      if (g.time - g.stepAt > 0.34) {
        playStep();
        g.stepAt = g.time;
      }
    }
  }
}

function render() {
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, g);
  drawHangingLantern(ctx, g);
  drawBram(ctx, g);
  drawMira(ctx, g);
  drawHotspotMarkers(ctx, g);
  drawInventory(ctx, g);
  drawVerbLabel(ctx, g);
  drawDialogue(ctx, g);
  if (g.endingShown) drawEnding(ctx, g);
}

function drawEnding(ctx, g) {
  ctx.fillStyle = 'rgba(10, 14, 28, 0.55)';
  ctx.fillRect(0, 0, W, H);
  const bw = 640;
  const bh = 200;
  const bx = (W - bw) / 2;
  const by = (H - bh) / 2 - 110;
  ctx.fillStyle = 'rgba(12, 15, 30, 0.92)';
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, bh);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f7d98d';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT', W / 2, by + 48);
  ctx.fillStyle = '#e8e0cc';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Dawn breaks over Gull Rock. The ship turns for the harbour,', W / 2, by + 96);
  ctx.fillText('safe in the beam of the lamp you woke.', W / 2, by + 122);
  ctx.fillStyle = '#8b94ad';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Click anywhere to play again.', W / 2, by + 168);
}

function refreshHover(x, y) {
  g.mouse.x = x;
  g.mouse.y = y;
  g.hover = null;
  g.hoverHotspot = null;
  if (g.dialogue) {
    const ci = dialogueHit(g, x, y);
    if (ci >= 0) g.hover = `choice:${ci}`;
    canvas.style.cursor = ci >= 0 ? 'pointer' : 'default';
    return;
  }
  const item = inventoryHit(g, x, y);
  if (item) {
    g.hover = `inv:${item}`;
    canvas.style.cursor = 'pointer';
    return;
  }
  const h = hotspotAt(g, x, y);
  if (h) {
    g.hover = `hotspot:${h.id}`;
    g.hoverHotspot = h;
    canvas.style.cursor = 'pointer';
    return;
  }
  canvas.style.cursor = 'default';
}

function onClick(event) {
  ensureAudio();
  const { x, y } = toGameCoords(event);
  if (g.endingShown) {
    resetGame(g);
    g.toastAt = g.time;
    render();
    return;
  }
  if (g.dialogue) {
    const ci = dialogueHit(g, x, y);
    if (ci >= 0) {
      playClick();
      g.dialogue.choices[ci].run(g);
    }
    return;
  }
  const item = inventoryHit(g, x, y);
  if (item) {
    if (g.selected && g.selected !== item) {
      useItemOnItem(g, g.selected, item);
    } else {
      useInventoryItem(g, item);
    }
    playClick();
    return;
  }
  const h = hotspotAt(g, x, y);
  if (h) {
    playClick();
    walkTo(h.stand.x, h.action);
    say(`${h.verb()}.`);
    return;
  }
  // Empty shore: just walk there.
  if (y > GROUND_Y - 40 && y < 648) {
    walkTo(x, null);
  }
}

function onKey(event) {
  if (event.key === 'Escape') {
    if (g.dialogue) closeDialogue(g);
    g.selected = null;
    return;
  }
  if (g.dialogue) {
    const n = Number(event.key);
    if (n >= 1 && n <= g.dialogue.choices.length) {
      g.dialogue.choices[n - 1].run(g);
    }
    return;
  }
  if (event.key === 'Tab') {
    event.preventDefault();
    const list = hotspotList(g);
    if (list.length === 0) return;
    g.focusIndex = (g.focusIndex + 1) % list.length;
    const h = list[g.focusIndex];
    g.hoverHotspot = h;
    say(`${h.verb()}. Press Enter to use it.`);
    return;
  }
  if (event.key === 'Enter' && g.focusIndex >= 0) {
    const list = hotspotList(g);
    const h = list[g.focusIndex];
    if (h) walkTo(h.stand.x, h.action);
  }
}

// ---- self-test: plays the whole puzzle chain through the same functions
// the clicks call, and reports PASS/FAIL to the console and the title. ----
function runSelfTest() {
  const results = [];
  const check = (name, ok) => {
    results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
    console.log(`SELFTEST ${ok ? 'PASS' : 'FAIL'} ${name}`);
  };
  try {
    runHotspotAction(g, 'talk-bram');
    check('dialogue opens with Bram', !!g.dialogue && g.dialogue.choices.length === 3);
    g.dialogue.choices[2].run(g); // ask for oil
    check('Bram gives the oil can', g.inventory.includes('oil-can') && g.flags.talked === 1);
    check('dialogue still open after oil', !!g.dialogue);
    closeDialogue(g);
    check('dialogue closes', g.dialogue === null);
    runHotspotAction(g, 'take-lantern');
    check('lantern taken', g.inventory.includes('lantern') && g.flags.lantern === 'held');
    const combined = useItemOnItem(g, 'oil-can', 'lantern');
    check('oil poured into lantern', combined && g.flags.lantern === 'oiled' && g.inventory.includes('oiled-lantern'));
    g.selected = 'oiled-lantern';
    runHotspotAction(g, 'brazier');
    check('lantern lit at brazier', g.flags.lantern === 'lit' && g.inventory.includes('lit-lantern'));
    g.selected = 'brass-key';
    runHotspotAction(g, 'door');
    check('door unlocked with brass key', g.flags.door === 'unlocked');
    runHotspotAction(g, 'door');
    check('lamp lit, ending starts', g.flags.lampLit === true && g.flags.door === 'open');
    g.time = g.flags.endingAt + 6;
    update(0);
    check('dawn breaks, ending shows', g.dawnAmount === 1 && g.endingShown === true);
    runHotspotAction(g, 'look-lamp');
    check('lamp room burns after ending', g.toast.includes('burns'));
    resetGame(g);
    check('restart resets the game', g.flags.lantern === 'hook' && g.inventory.length === 2 && !g.flags.lampLit);
    // Walk-then-act: clicking a hotspot makes Mira walk there first.
    resetGame(g);
    walkTo(800, 'talk-bram');
    check('Mira starts walking to Bram', g.mira.walking === true && g.pendingAction === 'talk-bram');
    for (let i = 0; i < 600 && g.mira.walking; i++) update(1 / 60);
    check('Mira arrives and the dialogue opens', g.mira.walking === false && !!g.dialogue);
    check('Mira stopped at the stand point', Math.abs(g.mira.x - 800) < 1);
    // Negative paths: the story's guardrails.
    resetGame(g);
    runHotspotAction(g, 'take-lantern');
    runHotspotAction(g, 'brazier');
    check('dry lantern refuses the brazier', g.toast.includes('dry'));
    runHotspotAction(g, 'door');
    check('locked door refuses without key', g.toast.includes('Locked'));
  } catch (err) {
    results.push(`FAIL exception: ${err.message}`);
    console.log(`SELFTEST FAIL exception: ${err.message}`);
  }
  const fails = results.filter((r) => r.startsWith('FAIL')).length;
  const summary = `SELFTEST ${results.length - fails}/${results.length} PASS`;
  console.log(summary);
  document.title = summary;
  window.__selftest = { results, fails, summary };
}

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = toGameCoords(event);
  refreshHover(x, y);
});
canvas.addEventListener('click', onClick);
window.addEventListener('keydown', onKey);
canvas.addEventListener('click', () => ensureAudio(), { once: true });

if (shot) applyShot(g, shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

window.__game = g;
g.toastAt = 0;
if (selftest) {
  render();
  runSelfTest();
  render();
} else {
  requestAnimationFrame(frame);
}
