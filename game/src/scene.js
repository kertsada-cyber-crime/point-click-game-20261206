// The painted night of Gull Rock: sky, moon, sea, lighthouse, pier, brazier
// and rain, all drawn on the canvas — no image files. Everything is
// deterministic: the rain uses a seeded generator, so the same moment always
// looks the same, which is what the screenshots need.

export const W = 1280;
export const H = 720;
export const HORIZON = 400;
export const GROUND_Y = 560;

// A tiny seeded generator so rain and waves never flicker between runs.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261206);
const STARS = Array.from({ length: 90 }, () => ({
  x: rand() * W,
  y: rand() * 300,
  r: 0.6 + rand() * 1.4,
  tw: rand() * Math.PI * 2,
}));
const RAIN = Array.from({ length: 110 }, () => ({
  x: rand() * W,
  y: rand() * H,
  len: 14 + rand() * 14,
  speed: 520 + rand() * 260,
}));
const CLOUDS = [
  { x: 120, y: 70, w: 340, h: 34, s: 6 },
  { x: 620, y: 46, w: 420, h: 40, s: 9 },
  { x: 980, y: 130, w: 300, h: 30, s: 5 },
];
const WAVES = Array.from({ length: 16 }, (_, i) => ({
  y: 414 + i * 8.5,
  phase: rand() * Math.PI * 2,
  amp: 2 + rand() * 3.5,
  speed: 0.6 + rand() * 0.9,
}));

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function drawSky(ctx, g) {
  const dawn = g.dawnAmount;
  const grad = ctx.createLinearGradient(0, 0, 0, HORIZON);
  grad.addColorStop(0, mix('#141a33', '#2c3a6e', dawn));
  grad.addColorStop(0.55, mix('#232c52', '#5d6fa8', dawn));
  grad.addColorStop(0.85, mix('#7a4a2e', '#c97e3f', dawn));
  grad.addColorStop(1, mix('#e8a34c', '#f7c873', dawn));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, HORIZON + 2);

  // Stars, fading as dawn comes.
  if (dawn < 0.7) {
    ctx.save();
    ctx.globalAlpha = 1 - dawn;
    for (const s of STARS) {
      const a = 0.35 + 0.4 * Math.abs(Math.sin(g.time * 0.7 + s.tw));
      ctx.globalAlpha = (1 - dawn) * a;
      ctx.fillStyle = '#dfe6ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // The moon, low and amber, with a halo.
  const mx = 1010;
  const my = 108;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 90);
  halo.addColorStop(0, 'rgba(250, 214, 140, 0.55)');
  halo.addColorStop(1, 'rgba(250, 214, 140, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 90, my - 90, 180, 180);
  ctx.fillStyle = '#f7d98d';
  ctx.beginPath();
  ctx.arc(mx, my, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 164, 90, 0.7)';
  ctx.beginPath();
  ctx.arc(mx - 13, my + 9, 5, 0, Math.PI * 2);
  ctx.arc(mx + 11, my - 11, 4, 0, Math.PI * 2);
  ctx.arc(mx + 2, my + 13, 3, 0, Math.PI * 2);
  ctx.fill();

  // Storm clouds, slow and heavy.
  ctx.fillStyle = 'rgba(16, 20, 40, 0.85)';
  for (const c of CLOUDS) {
    const cx = ((c.x + g.time * c.s) % (W + 500)) - 250;
    ctx.beginPath();
    ctx.ellipse(cx, c.y, c.w / 2, c.h / 2, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + c.w * 0.28, c.y + 8, c.w * 0.32, c.h * 0.55, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - c.w * 0.3, c.y + 6, c.w * 0.3, c.h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function mix(hexA, hexB, t) {
  const pa = [1, 3, 5].map((i) => parseInt(hexA.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(hexB.slice(i, i + 2), 16));
  const out = pa.map((v, i) => Math.round(lerp(v, pb[i], t)));
  return `rgb(${out[0]}, ${out[1]}, ${out[2]})`;
}

function drawSea(ctx, g) {
  const dawn = g.dawnAmount;
  const grad = ctx.createLinearGradient(0, HORIZON, 0, GROUND_Y + 40);
  grad.addColorStop(0, mix('#1d2b45', '#8a6a4a', dawn));
  grad.addColorStop(0.5, mix('#16233a', '#6b563e', dawn));
  grad.addColorStop(1, mix('#0e1728', '#3d3226', dawn));
  ctx.fillStyle = grad;
  ctx.fillRect(0, HORIZON, W, GROUND_Y - HORIZON + 40);

  // Moonlight path on the water.
  ctx.save();
  ctx.globalAlpha = 0.12 * (1 - dawn * 0.5);
  ctx.fillStyle = '#f7d98d';
  ctx.beginPath();
  ctx.moveTo(960, HORIZON);
  ctx.lineTo(1060, HORIZON);
  ctx.lineTo(1130, GROUND_Y);
  ctx.lineTo(890, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Rolling wave crests.
  ctx.strokeStyle = 'rgba(190, 210, 235, 0.18)';
  ctx.lineWidth = 1.6;
  for (const w of WAVES) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = w.y + Math.sin(x * 0.012 + g.time * w.speed + w.phase) * w.amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // The ship coming in through the dark — closer once the lamp is lit.
  const shipX = lerp(470, 620, g.dawnAmount);
  const shipY = 392;
  const bob = Math.sin(g.time * 0.9) * 2.5;
  ctx.save();
  ctx.translate(shipX, shipY + bob);
  ctx.fillStyle = '#0a0f1e';
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(44, 14);
  ctx.lineTo(-44, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(190, 210, 235, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.stroke();
  // Mast, mainsail and jib.
  ctx.fillStyle = '#0a0f1e';
  ctx.fillRect(-3, -52, 5, 52);
  ctx.beginPath();
  ctx.moveTo(2, -50);
  ctx.lineTo(2, -8);
  ctx.lineTo(34, -8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-2, -46);
  ctx.lineTo(-2, -8);
  ctx.lineTo(-26, -8);
  ctx.closePath();
  ctx.fill();
  // A small red flag at the masthead.
  ctx.fillStyle = '#a33327';
  ctx.beginPath();
  ctx.moveTo(2, -52);
  ctx.lineTo(16, -48);
  ctx.lineTo(2, -44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = g.flags.lampLit ? '#ffd98a' : '#5a4a30';
  ctx.fillRect(-26, -22, 12, 9);
  ctx.fillRect(-8, -22, 12, 9);
  ctx.restore();
}

function drawShore(ctx, g) {
  const dawn = g.dawnAmount;
  // Rocky foreground, darkest at the bottom.
  const grad = ctx.createLinearGradient(0, GROUND_Y - 20, 0, H);
  grad.addColorStop(0, mix('#2a2f42', '#6e5a44', dawn));
  grad.addColorStop(1, mix('#141824', '#3a2f22', dawn));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 6);
  ctx.quadraticCurveTo(220, GROUND_Y - 16, 460, GROUND_Y + 2);
  ctx.quadraticCurveTo(700, GROUND_Y + 18, 940, GROUND_Y - 4);
  ctx.quadraticCurveTo(1120, GROUND_Y - 14, W, GROUND_Y + 8);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Rocks and wet shine.
  ctx.fillStyle = 'rgba(10, 12, 22, 0.55)';
  const rocks = [
    [90, 640, 46, 20], [210, 668, 60, 24], [420, 652, 38, 16],
    [560, 678, 70, 26], [760, 648, 44, 18], [900, 682, 58, 22],
    [1150, 660, 52, 20],
  ];
  for (const [x, y, w, h] of rocks) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, Math.PI, 0);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(200, 215, 240, 0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, 606);
  ctx.quadraticCurveTo(300, 596, 520, 606);
  ctx.stroke();
}

function drawPier(ctx, g) {
  // Wooden pier from the left shore, out over the water.
  const dawn = g.dawnAmount;
  ctx.save();
  ctx.fillStyle = mix('#4a3421', '#7a5c38', dawn);
  ctx.beginPath();
  ctx.moveTo(20, 516);
  ctx.lineTo(430, 500);
  ctx.lineTo(430, 528);
  ctx.lineTo(20, 546);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 12, 6, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const x0 = 40 + i * 44;
    ctx.beginPath();
    ctx.moveTo(x0, 514 - i * 1.8);
    ctx.lineTo(x0, 544 - i * 1.8);
    ctx.stroke();
  }
  // Pier posts.
  ctx.fillStyle = mix('#3a2817', '#62482c', dawn);
  ctx.fillRect(58, 500, 14, 86);
  ctx.fillRect(238, 494, 14, 88);
  ctx.fillRect(408, 490, 14, 90);
  // The hook post where the storm lantern hangs.
  ctx.fillRect(322, 452, 12, 66);
  ctx.fillRect(322, 452, 34, 8);
  ctx.restore();

  // Bram's boat, tied at the pier's end, bobbing.
  const bob = Math.sin(g.time * 0.8 + 1.2) * 3;
  ctx.save();
  ctx.translate(150, 566 + bob);
  ctx.fillStyle = mix('#3d2c1c', '#6b4c2c', dawn);
  ctx.beginPath();
  ctx.moveTo(-72, 0);
  ctx.quadraticCurveTo(-40, 22, 0, 22);
  ctx.quadraticCurveTo(46, 22, 74, 0);
  ctx.lineTo(58, -10);
  ctx.lineTo(-58, -10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = mix('#2c2013', '#4e3820', dawn);
  ctx.fillRect(-58, -12, 116, 5);
  ctx.fillStyle = '#20242e';
  ctx.beginPath();
  ctx.moveTo(-8, -12);
  ctx.lineTo(8, -12);
  ctx.lineTo(0, -46);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLighthouse(ctx, g) {
  const dawn = g.dawnAmount;
  const lit = g.flags.lampLit;
  // Stone tower, right of frame.
  const grad = ctx.createLinearGradient(1010, 0, 1150, 0);
  grad.addColorStop(0, mix('#5c5648', '#8a7a5e', dawn));
  grad.addColorStop(0.5, mix('#6e675a', '#9c8c6e', dawn));
  grad.addColorStop(1, mix('#4a4438', '#77694f', dawn));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(1032, GROUND_Y);
  ctx.lineTo(1052, 238);
  ctx.lineTo(1128, 238);
  ctx.lineTo(1148, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Stone courses.
  ctx.strokeStyle = 'rgba(20, 16, 10, 0.35)';
  ctx.lineWidth = 1.5;
  for (let y = 270; y < GROUND_Y; y += 34) {
    ctx.beginPath();
    ctx.moveTo(1040 + (y - 238) * 0.03, y);
    ctx.lineTo(1140 - (y - 238) * 0.03, y);
    ctx.stroke();
  }
  // Warm windows.
  ctx.fillStyle = lit ? '#ffd98a' : '#f7c873';
  ctx.fillRect(1076, 330, 26, 34);
  ctx.fillRect(1072, 430, 26, 34);
  ctx.strokeStyle = 'rgba(20, 16, 10, 0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1076, 330, 26, 34);
  ctx.strokeRect(1072, 430, 26, 34);
  ctx.beginPath();
  ctx.moveTo(1089, 330);
  ctx.lineTo(1089, 364);
  ctx.moveTo(1076, 347);
  ctx.lineTo(1102, 347);
  ctx.stroke();

  // The lamp-room door, stone-arched, at the tower's foot.
  const doorX = 1052;
  const doorY = 452;
  ctx.fillStyle = mix('#2e2620', '#5c4a34', dawn);
  ctx.beginPath();
  ctx.moveTo(doorX, GROUND_Y);
  ctx.lineTo(doorX, doorY + 22);
  ctx.quadraticCurveTo(doorX + 34, doorY - 14, doorX + 68, doorY + 22);
  ctx.lineTo(doorX + 68, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10, 8, 5, 0.8)';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (g.flags.door === 'open') {
    ctx.fillStyle = '#f7c873';
    ctx.beginPath();
    ctx.moveTo(doorX + 6, GROUND_Y);
    ctx.lineTo(doorX + 6, doorY + 24);
    ctx.quadraticCurveTo(doorX + 34, doorY - 8, doorX + 62, doorY + 24);
    ctx.lineTo(doorX + 62, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }
  // Brass keyhole glint when locked.
  if (g.flags.door === 'locked') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(doorX + 52, 512, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gallery and lamp room.
  ctx.fillStyle = mix('#3a342a', '#5e5240', dawn);
  ctx.fillRect(1038, 214, 104, 26);
  ctx.fillStyle = mix('#1c1a16', '#33291c', dawn);
  ctx.fillRect(1050, 168, 80, 48);
  ctx.fillStyle = lit ? '#ffe9a8' : '#20242e';
  ctx.fillRect(1058, 176, 64, 32);
  ctx.strokeStyle = 'rgba(12, 10, 8, 0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1050, 168, 80, 48);
  ctx.beginPath();
  ctx.moveTo(1058, 176);
  ctx.lineTo(1058, 208);
  ctx.moveTo(1074, 176);
  ctx.lineTo(1074, 208);
  ctx.moveTo(1090, 176);
  ctx.lineTo(1090, 208);
  ctx.moveTo(1106, 176);
  ctx.lineTo(1106, 208);
  ctx.stroke();
  // Roof cap.
  ctx.fillStyle = mix('#2a2118', '#4a3a26', dawn);
  ctx.beginPath();
  ctx.moveTo(1042, 168);
  ctx.lineTo(1090, 138);
  ctx.lineTo(1138, 168);
  ctx.closePath();
  ctx.fill();

  // The great lamp's beam, sweeping once it wakes.
  if (lit) {
    const angle = Math.sin(g.time * 0.5) * 0.55 - 0.15;
    const bx = 1090;
    const by = 192;
    const beam = ctx.createLinearGradient(bx, by, bx + Math.cos(angle) * 900, by + Math.sin(angle) * 900);
    beam.addColorStop(0, 'rgba(255, 233, 168, 0.5)');
    beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(bx, by - 12);
    ctx.lineTo(bx + Math.cos(angle - 0.1) * 900, by + Math.sin(angle - 0.1) * 900);
    ctx.lineTo(bx + Math.cos(angle + 0.1) * 900, by + Math.sin(angle + 0.1) * 900);
    ctx.closePath();
    ctx.fill();
    const glow = ctx.createRadialGradient(bx, by, 4, bx, by, 120);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.8)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(bx - 120, by - 120, 240, 240);
    ctx.restore();
  }
}

function drawBrazier(ctx, g) {
  const dawn = g.dawnAmount;
  const lit = g.flags.lantern === 'lit' || g.flags.lampLit;
  const x = 700;
  const y = 548;
  // Tripod legs.
  ctx.strokeStyle = mix('#241c12', '#4a3820', dawn);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 66);
  ctx.lineTo(x, y + 8);
  ctx.lineTo(x + 26, y + 66);
  ctx.moveTo(x - 18, y + 66);
  ctx.lineTo(x, y + 8);
  ctx.lineTo(x + 18, y + 66);
  ctx.stroke();
  // The bowl.
  ctx.fillStyle = mix('#3a332a', '#5e5140', dawn);
  ctx.beginPath();
  ctx.moveTo(x - 34, y);
  ctx.quadraticCurveTo(x, y + 26, x + 34, y);
  ctx.quadraticCurveTo(x, y + 10, x - 34, y);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    const flick = 1 + Math.sin(g.time * 9) * 0.12 + Math.sin(g.time * 23) * 0.06;
    const glow = ctx.createRadialGradient(x, y - 6, 4, x, y - 6, 110 * flick);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.75)');
    glow.addColorStop(0.5, 'rgba(255, 140, 50, 0.25)');
    glow.addColorStop(1, 'rgba(255, 140, 50, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = glow;
    ctx.fillRect(x - 120, y - 120, 240, 240);
    ctx.restore();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(x, y - 34 * flick);
    ctx.quadraticCurveTo(x + 12, y - 12, x, y);
    ctx.quadraticCurveTo(x - 12, y - 12, x, y - 34 * flick);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(x, y - 20 * flick);
    ctx.quadraticCurveTo(x + 6, y - 6, x, y);
    ctx.quadraticCurveTo(x - 6, y - 6, x, y - 20 * flick);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(12, 10, 8, 0.8)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRain(ctx, g) {
  ctx.save();
  ctx.strokeStyle = 'rgba(190, 205, 235, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (const d of RAIN) {
    const y = ((d.y + g.time * d.speed) % (H + 40)) - 20;
    const x = d.x + ((g.time * 60) % 40) * 0.4;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + d.len);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawScene(ctx, g) {
  drawSky(ctx, g);
  drawSea(ctx, g);
  drawShore(ctx, g);
  drawPier(ctx, g);
  drawLighthouse(ctx, g);
  drawBrazier(ctx, g);
  drawRain(ctx, g);
}
