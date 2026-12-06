// Hotspots: the things in the scene that answer back. Each one knows where
// it is, where Mira stands to use it, what the cursor should say, and what
// happens when she gets there. Hovering one lights a soft ring around it and
// shows its verb — the cursor is the genre's language.

export function hotspotList(g) {
  const list = [
    {
      id: 'bram',
      x: 872, y: 500, r: 62,
      stand: { x: 800, y: 594 },
      verb: () => 'Talk to Bram',
      action: 'talk-bram',
    },
    {
      id: 'lantern-hook',
      x: 340, y: 472, r: 40,
      stand: { x: 372, y: 594 },
      verb: () => (g.flags.lantern === 'hook' ? 'Take the storm lantern' : 'The lantern’s hook (empty)'),
      action: 'take-lantern',
      visible: () => g.flags.lantern === 'hook',
    },
    {
      id: 'brazier',
      x: 700, y: 540, r: 52,
      stand: { x: 636, y: 594 },
      verb: () => {
        if (g.flags.lantern === 'oiled' && g.selected === 'oiled-lantern') return 'Light the lantern';
        if (g.flags.lantern === 'lit') return 'The brazier (burning)';
        return 'Look at the brazier';
      },
      action: 'brazier',
    },
    {
      id: 'door',
      x: 1086, y: 508, r: 56,
      stand: { x: 1000, y: 594 },
      verb: () => {
        if (g.flags.door === 'locked') return g.selected === 'brass-key' ? 'Unlock the door' : 'The lamp-room door (locked)';
        if (g.flags.door === 'unlocked') return g.flags.lantern === 'lit' ? 'Carry the light inside' : 'The lamp-room door (open the dark)';
        return 'The lamp-room door (open)';
      },
      action: 'door',
    },
    {
      id: 'boat',
      x: 150, y: 566, r: 58,
      stand: { x: 250, y: 594 },
      verb: () => 'Look at Bram’s boat',
      action: 'look-boat',
    },
    {
      id: 'lamp-room',
      x: 1090, y: 192, r: 44,
      stand: { x: 1000, y: 594 },
      verb: () => (g.flags.lampLit ? 'The great lamp (burning!)' : 'Look at the dark lamp room'),
      action: 'look-lamp',
    },
  ];
  return list.filter((h) => !h.visible || h.visible());
}

export function hotspotAt(g, x, y) {
  for (const h of hotspotList(g)) {
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

export function drawHotspotMarkers(ctx, g) {
  const hovered = g.hoverHotspot;
  const focused = g.focusIndex >= 0 ? hotspotList(g)[g.focusIndex] : null;
  for (const h of hotspotList(g)) {
    const active = (hovered && hovered.id === h.id) || (focused && focused.id === h.id);
    if (!active) continue;
    const pulse = 1 + Math.sin(g.time * 4) * 0.08;
    ctx.save();
    ctx.strokeStyle = 'rgba(247, 217, 141, 0.85)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
}

export function drawVerbLabel(ctx, g) {
  const h = g.hoverHotspot;
  if (!h || g.dialogue) return;
  const label = h.verb();
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  let x = Math.min(Math.max(g.mouse.x + 14, 8), 1280 - w - 8);
  let y = Math.min(g.mouse.y - 34, 700);
  ctx.fillStyle = 'rgba(12, 15, 30, 0.92)';
  ctx.fillRect(x, y, w, 26);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, 26);
  ctx.fillStyle = '#f7d98d';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 12, y + 14);
}
