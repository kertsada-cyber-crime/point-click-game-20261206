// Mira and Bram, drawn by silhouette: a small red-hooded apprentice and a
// broad old fisherman in a yellow raincoat. Both are simple canvas figures —
// readable at a glance, which is what the genre needs.

import { GROUND_Y } from './scene.js';

// Mira, the apprentice keeper. She walks the shore at GROUND_Y; `walking`
// swings her legs and bobs her cloak.
export function drawMira(ctx, g) {
  const m = g.mira;
  const bob = m.walking ? Math.abs(Math.sin(g.time * 11)) * 3 : Math.sin(g.time * 1.6) * 1;
  const x = m.x;
  const y = GROUND_Y + 34 - bob;
  const step = m.walking ? Math.sin(g.time * 11) * 7 : 0;
  const dir = m.face;

  ctx.save();
  ctx.translate(x, y);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 36 - bob, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs and boots.
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(-4 + step, 34);
  ctx.moveTo(4, 6);
  ctx.lineTo(4 - step, 34);
  ctx.stroke();

  // Red cloak, the silhouette that reads from across the scene.
  ctx.fillStyle = '#a33327';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(15, -28, 16, -2);
  ctx.quadraticCurveTo(17, 8, 12, 10);
  ctx.lineTo(-12, 10);
  ctx.quadraticCurveTo(-17, 8, -16, -2);
  ctx.quadraticCurveTo(-15, -28, 0, -34);
  ctx.closePath();
  ctx.fill();
  // Cloak shading and clasp.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(15, -28, 16, -2);
  ctx.lineTo(6, -2);
  ctx.quadraticCurveTo(6, -26, 0, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(0, -22, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Hood and face.
  ctx.fillStyle = '#8c2b21';
  ctx.beginPath();
  ctx.arc(0, -38, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(dir * 3, -37, 7.5, 0, Math.PI * 2);
  ctx.fill();
  // Hair escaping the hood.
  ctx.fillStyle = '#3a2415';
  ctx.beginPath();
  ctx.arc(-dir * 2, -44, 8, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  // The lantern she carries, once it is lit — a warm dot in the dark.
  if (g.flags.lantern === 'lit' && !g.flags.lampLit) {
    drawLanternInHand(ctx, dir);
  }
  ctx.restore();
}

function drawLanternInHand(ctx, dir) {
  const lx = dir * 18;
  const ly = -6;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
  glow.addColorStop(0, 'rgba(255, 210, 120, 0.85)');
  glow.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 34, ly - 34, 68, 68);
  ctx.restore();
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 2;
  ctx.strokeRect(lx - 5, ly - 8, 10, 14);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(lx - 3.5, ly - 6, 7, 10);
}

// Bram, the old fisherman: yellow oilskin, wide hat, white beard, hands in
// pockets, unimpressed by the storm because he has seen worse.
export function drawBram(ctx, g) {
  const x = 872;
  const y = GROUND_Y + 30;
  const sway = Math.sin(g.time * 0.8) * 1.5;

  ctx.save();
  ctx.translate(x + sway, y);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 34, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boots and legs.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(-14, 8, 10, 26);
  ctx.fillRect(4, 8, 10, 26);

  // Yellow oilskin coat — the one warm colour in the storm.
  ctx.fillStyle = '#d9a521';
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.quadraticCurveTo(22, -38, 24, -6);
  ctx.quadraticCurveTo(25, 8, 18, 10);
  ctx.lineTo(-18, 10);
  ctx.quadraticCurveTo(-25, 8, -24, -6);
  ctx.quadraticCurveTo(-22, -38, 0, -44);
  ctx.closePath();
  ctx.fill();
  // Coat folds and buttons.
  ctx.strokeStyle = 'rgba(120, 85, 10, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.lineTo(0, 8);
  ctx.moveTo(-12, -30);
  ctx.lineTo(-14, 6);
  ctx.moveTo(12, -30);
  ctx.lineTo(14, 6);
  ctx.stroke();
  ctx.fillStyle = '#8a6410';
  for (const by of [-28, -14, 0]) {
    ctx.beginPath();
    ctx.arc(0, by, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arms, hands in pockets.
  ctx.fillStyle = '#c9971c';
  ctx.beginPath();
  ctx.ellipse(-20, -18, 7, 16, 0.35, 0, Math.PI * 2);
  ctx.ellipse(20, -18, 7, 16, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Head, beard, and the wide sou'wester hat.
  ctx.fillStyle = '#d9a98a';
  ctx.beginPath();
  ctx.arc(0, -52, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(-9, -48);
  ctx.quadraticCurveTo(0, -30, 9, -48);
  ctx.quadraticCurveTo(6, -40, 0, -40);
  ctx.quadraticCurveTo(-6, -40, -9, -48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9971c';
  ctx.beginPath();
  ctx.ellipse(0, -60, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -62, 11, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

// The storm lantern on its hook at the pier post, swaying in the wind.
// It hangs here until Mira takes it; its flame state follows the puzzle.
export function drawHangingLantern(ctx, g) {
  if (g.flags.lantern !== 'hook') return;
  const sway = Math.sin(g.time * 1.4) * 4;
  const x = 340 + sway;
  const y = 470;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#1c1a16';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-sway, -18);
  ctx.lineTo(0, -8);
  ctx.stroke();
  ctx.strokeRect(-8, -8, 16, 24);
  ctx.fillStyle = '#f7d98d';
  ctx.fillRect(-6, -5, 12, 18);
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(-10, 16, 20, 4);
  ctx.fillRect(-9, -12, 18, 4);
  const glow = ctx.createRadialGradient(0, 4, 2, 0, 4, 44);
  glow.addColorStop(0, 'rgba(255, 210, 120, 0.5)');
  glow.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = glow;
  ctx.fillRect(-44, -40, 88, 88);
  ctx.restore();
  ctx.restore();
}
