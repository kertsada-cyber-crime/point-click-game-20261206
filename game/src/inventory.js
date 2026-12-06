// The inventory strip along the bottom of the screen: what Mira carries,
// drawn as small painted icons. She starts with the brass key and her
// grandmother's letter — two objects visible from the first moment, as the
// bounty asks. The oil can and the lantern join as the story gives them.

export const ITEMS = {
  'brass-key': { name: 'Brass Key', blurb: 'Heavy, warm from your pocket. It fits the lamp-room door.' },
  letter: { name: "Grandmother's Letter", blurb: 'Ada wrote it the winter she kept the light. Read it.' },
  'oil-can': { name: 'Oil Can', blurb: 'Bram’s battered can, half full of lamp oil.' },
  lantern: { name: 'Storm Lantern', blurb: 'A lantern built for weather. Its wick is dry.' },
  'oiled-lantern': { name: 'Oiled Lantern', blurb: 'The wick drinks the oil. Now it needs a flame.' },
  'lit-lantern': { name: 'Lit Lantern', blurb: 'A small brave flame, cupped against the wind.' },
};

export const STRIP = { x: 0, y: 648, w: 1280, h: 72, slot: 76, gap: 10 };
export const STRIP_LABEL_Y = 700;

export function slotRect(index) {
  const total = 6 * (STRIP.slot + STRIP.gap) - STRIP.gap;
  const x0 = (STRIP.w - total) / 2 + index * (STRIP.slot + STRIP.gap);
  return { x: x0, y: STRIP.y + 6, w: STRIP.slot, h: 58 };
}

export function drawIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (id === 'brass-key') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-8, -8, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, -2);
    ctx.lineTo(14, 14);
    ctx.moveTo(8, 8);
    ctx.lineTo(14, 2);
    ctx.moveTo(12, 12);
    ctx.lineTo(18, 6);
    ctx.stroke();
  } else if (id === 'letter') {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-14, -10, 28, 20);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2;
    ctx.strokeRect(-14, -10, 28, 20);
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.lineTo(0, 2);
    ctx.lineTo(14, -10);
    ctx.stroke();
    ctx.fillStyle = '#a33327';
    ctx.beginPath();
    ctx.arc(0, 4, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'oil-can') {
    ctx.fillStyle = '#7a7d84';
    ctx.beginPath();
    ctx.moveTo(-12, -6);
    ctx.lineTo(-12, 12);
    ctx.lineTo(10, 12);
    ctx.lineTo(10, -6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4a4d52';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, -6);
    ctx.lineTo(-6, -14);
    ctx.lineTo(4, -14);
    ctx.lineTo(10, -6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.quadraticCurveTo(20, -10, 18, -18);
    ctx.stroke();
    ctx.fillStyle = '#c9971c';
    ctx.fillRect(-12, 2, 22, 3);
  } else {
    // Lantern in its three states: dry, oiled, lit.
    const lit = id === 'lit-lantern';
    if (lit) {
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
      glow.addColorStop(0, 'rgba(255, 210, 120, 0.9)');
      glow.addColorStop(1, 'rgba(255, 210, 120, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = glow;
      ctx.fillRect(-26, -26, 52, 52);
      ctx.restore();
    }
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-9, -12, 18, 26);
    ctx.fillStyle = lit ? '#ffe9a8' : id === 'oiled-lantern' ? '#c9a86a' : '#8a94a8';
    ctx.fillRect(-6.5, -9, 13, 20);
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(-11, 14, 22, 4);
    ctx.fillRect(-10, -16, 20, 4);
    if (lit) {
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.quadraticCurveTo(4, 0, 0, 4);
      ctx.quadraticCurveTo(-4, 0, 0, -6);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawInventory(ctx, g) {
  // The strip itself.
  ctx.fillStyle = 'rgba(10, 13, 26, 0.92)';
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.fillStyle = 'rgba(217, 164, 65, 0.5)';
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, 2);

  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#8b94ad';
  ctx.fillText('MIRA’S POCKETS', 24, STRIP.y + 36);

  g.inventory.forEach((id, i) => {
    const r = slotRect(i);
    const selected = g.selected === id;
    const hovered = g.hover === `inv:${id}`;
    ctx.fillStyle = selected ? 'rgba(217, 164, 65, 0.28)' : hovered ? 'rgba(120, 140, 190, 0.22)' : 'rgba(40, 48, 74, 0.75)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = selected ? '#d9a441' : 'rgba(139, 148, 173, 0.55)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    drawIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2 - 2, 1);
    if (selected || hovered) {
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = selected ? '#f7d98d' : '#c8d0e4';
      ctx.fillText(ITEMS[id].name, r.x + r.w / 2, STRIP.y + STRIP.h - 6);
    }
  });

  // The narration line, just above the strip.
  if (g.toast) {
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(10, 13, 26, 0.75)';
    const w = ctx.measureText(g.toast).width + 28;
    ctx.fillRect((W_CENTER - w / 2), STRIP.y - 34, w, 26);
    ctx.fillStyle = '#e8e0cc';
    ctx.fillText(g.toast, W_CENTER, STRIP.y - 21);
  }
}

const W_CENTER = 640;

export function inventoryHit(g, x, y) {
  for (let i = 0; i < g.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return g.inventory[i];
  }
  return null;
}
