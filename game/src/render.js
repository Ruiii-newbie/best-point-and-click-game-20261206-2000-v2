// render.js — one clear job: paint everything. The night market is drawn fresh
// on canvas every frame: sky, stalls, string lights, the two characters, the
// cat, the hotspots, the HUD, the dialogue box and the inventory strip.
import { VIEW, TITLE, HOOK_LINE, HOTSPOTS, ITEMS } from './config.js';
import { objectiveText, itemName } from './state.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function pill(ctx, x, y, text, fg, bg) {
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = bg;
  roundRect(ctx, x - w / 2, y, w, 26, 13);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 14);
}

function drawSky(ctx, t, lit) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, lit ? '#2a1b4d' : '#160b2e');
  g.addColorStop(0.6, lit ? '#5b2a52' : '#3a1445');
  g.addColorStop(1, lit ? '#8a4a3a' : '#57203a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, 560);
  // stars
  ctx.fillStyle = 'rgba(255,244,200,0.9)';
  const stars = [[80, 60], [210, 40], [360, 90], [520, 45], [700, 70], [900, 38], [1080, 80], [1210, 50], [450, 130], [980, 130], [150, 150], [620, 110]];
  for (const [x, y] of stars) {
    const tw = 0.5 + 0.5 * Math.sin(t / 700 + x);
    ctx.globalAlpha = 0.35 + 0.55 * tw;
    ctx.fillRect(x, y, 3, 3);
  }
  ctx.globalAlpha = 1;
  // moon
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath(); ctx.arc(1150, 90, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = lit ? '#f7d98a' : '#e8d5a0';
  ctx.beginPath(); ctx.arc(1136, 80, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1162, 100, 6, 0, Math.PI * 2); ctx.fill();
}

function drawStringLights(ctx, t, lit) {
  ctx.strokeStyle = '#1c0f2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(640, 260, 1280, 140);
  ctx.stroke();
  const colors = ['#ff5d5d', '#ffd166', '#6ee7a0', '#6ec3ff', '#ff9de2'];
  for (let i = 0; i < 17; i++) {
    const u = i / 16;
    const x = u * 1280;
    const y = 150 + Math.sin(u * Math.PI) * 95 - 10;
    const flick = lit ? 1 : 0.55 + 0.45 * Math.sin(t / 300 + i * 1.7);
    ctx.globalAlpha = flick;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath(); ctx.arc(x, y + 12, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,140,0.35)';
    ctx.beginPath(); ctx.arc(x, y + 12, 14, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawStall(ctx, x, y, w, h, awning, mode) {
  // wooden stall body
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#7d4f2e';
  for (let i = 1; i < 5; i++) ctx.fillRect(x + (w / 5) * i - 1, y, 2, h);
  // striped awning
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? awning : '#fff3d6';
    ctx.fillRect(x - 8 + (i * (w + 16)) / 8, y - 34, (w + 16) / 8, 34);
  }
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(x - 8, y - 4, w + 16, 6);
  // counter goods
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x - 4, y + h * 0.55, w + 8, 14);
  if (mode === 'goods') {
    // Bu Mina's stall: baskets of fruit and snacks, always open for business
    ctx.fillStyle = '#2b1a10';
    ctx.fillRect(x + 14, y + 16, w - 28, h * 0.5);
    const fruit = ['#ff5d5d', '#ffd166', '#6ee7a0', '#ff9de2', '#ff8c42'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = fruit[i];
      ctx.beginPath(); ctx.arc(x + 34 + i * 38, y + 78, 13, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 40 + i * 38, y + 52, 11, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ BUAH & JAJAN ✦', x + w / 2, y + 116);
    return;
  }
  if (mode === 'open') {
    ctx.fillStyle = '#2b1a10';
    ctx.fillRect(x + 14, y + 16, w - 28, h * 0.5);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ KIOS TERBUKA ✦', x + w / 2, y + 44);
    ctx.fillStyle = '#ff9de2';
    ctx.beginPath(); ctx.arc(x + w / 2 - 30, y + 78, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6ee7a0';
    ctx.beginPath(); ctx.arc(x + w / 2 + 10, y + 78, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6ec3ff';
    ctx.beginPath(); ctx.arc(x + w / 2 + 44, y + 78, 9, 0, Math.PI * 2); ctx.fill();
  } else {
    // locked shutter slats
    ctx.fillStyle = '#4a2f1a';
    for (let i = 0; i < 6; i++) ctx.fillRect(x + 12, y + 18 + i * 26, w - 24, 16);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.62, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(x + w / 2 - 3, y + h * 0.62 - 5, 6, 12);
  }
}

function drawPerson(ctx, x, y, scale, palette, isMina) {
  // a painted character who reads by silhouette: head, shawl, body, arms
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = palette.skin;
  ctx.beginPath(); ctx.arc(0, -118, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = palette.hair;
  ctx.beginPath(); ctx.arc(0, -124, 21, Math.PI, 0); ctx.fill();
  ctx.fillRect(-21, -124, 42, 10);
  if (isMina) {
    // bun + shawl
    ctx.fillStyle = palette.hair;
    ctx.beginPath(); ctx.arc(0, -142, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = palette.shawl;
    ctx.beginPath(); ctx.moveTo(-26, -96); ctx.quadraticCurveTo(0, -84, 26, -96);
    ctx.lineTo(20, -58); ctx.quadraticCurveTo(0, -70, -20, -58); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = palette.cloth;
  ctx.beginPath();
  ctx.moveTo(-24, -92);
  ctx.quadraticCurveTo(-30, -20, -18, 0);
  ctx.lineTo(18, 0);
  ctx.quadraticCurveTo(30, -20, 24, -92);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = palette.skin;
  ctx.fillRect(-26, -88, 10, 34);
  ctx.fillRect(16, -88, 10, 34);
  ctx.fillStyle = palette.pants;
  ctx.fillRect(-18, 0, 14, 46);
  ctx.fillRect(4, 0, 14, 46);
  ctx.restore();
}

function drawCat(ctx, x, y, t, fed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e8862e';
  // body
  ctx.beginPath(); ctx.ellipse(0, 0, 42, 22, 0, 0, Math.PI * 2); ctx.fill();
  // head
  ctx.beginPath(); ctx.arc(44, -14, 18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(32, -28); ctx.lineTo(36, -42); ctx.lineTo(44, -30); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(48, -30); ctx.lineTo(54, -42); ctx.lineTo(58, -28); ctx.closePath(); ctx.fill();
  // tail, swaying
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-40, -4);
  ctx.quadraticCurveTo(-62, -26 + Math.sin(t / 500) * 6, -52, -44);
  ctx.stroke();
  // stripes
  ctx.strokeStyle = '#b85c14';
  ctx.lineWidth = 3;
  for (let i = -1; i < 2; i++) {
    ctx.beginPath(); ctx.moveTo(i * 16 - 6, -20); ctx.lineTo(i * 16 - 2, -4); ctx.stroke();
  }
  ctx.fillStyle = '#1c0f2e';
  ctx.beginPath(); ctx.arc(50, -16, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (fed) {
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Si Oren pergi bermain…', x + 10, y - 56);
  }
}

function drawLanternPost(ctx, x, y, t, lit) {
  ctx.strokeStyle = '#2b1a10';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x, y + 190); ctx.lineTo(x, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y - 6, x + 64, y + 14); ctx.stroke();
  const glow = lit ? 1 : 0.25 + 0.1 * Math.sin(t / 600);
  ctx.globalAlpha = glow;
  ctx.fillStyle = lit ? 'rgba(255,190,80,0.5)' : 'rgba(255,190,80,0.12)';
  ctx.beginPath(); ctx.arc(x + 66, y + 34, lit ? 60 : 26, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = lit ? '#ffb84d' : '#8a7a5a';
  ctx.beginPath(); ctx.moveTo(x + 52, y + 18); ctx.lineTo(x + 80, y + 18); ctx.lineTo(x + 76, y + 52); ctx.lineTo(x + 56, y + 52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(x + 58, y + 12, 16, 6);
  ctx.fillRect(x + 58, y + 52, 16, 5);
}

function drawHotspot(ctx, id, rect, state, t, alwaysLabel) {
  const hovered = state.hover === id;
  const pulse = 0.5 + 0.5 * Math.sin(t / 350);
  ctx.save();
  ctx.strokeStyle = hovered ? '#ffd166' : `rgba(255,209,102,${0.45 + 0.4 * pulse})`;
  ctx.lineWidth = hovered ? 4 : 2.5;
  ctx.setLineDash([8, 6]);
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  if (hovered || alwaysLabel) {
    pill(ctx, rect.x + rect.w / 2, rect.y - 34, rect.label, '#1c0f2e', hovered ? '#ffd166' : 'rgba(255,243,214,0.92)');
  }
  ctx.restore();
}

function drawHud(ctx, state) {
  // top bar
  ctx.fillStyle = 'rgba(18,10,30,0.88)';
  ctx.fillRect(0, 0, VIEW.w, 64);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(TITLE, 18, 24);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText(HOOK_LINE, 18, 48);
  // objective chip, top right
  const obj = objectiveText(state);
  ctx.font = 'bold 16px Georgia, serif';
  const w = ctx.measureText(obj).width + 28;
  ctx.fillStyle = state.flags.ending ? '#6ee7a0' : '#2a1b4d';
  roundRect(ctx, VIEW.w - w - 16, 12, w, 40, 20);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  roundRect(ctx, VIEW.w - w - 16, 12, w, 40, 20);
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'center';
  ctx.fillText(obj, VIEW.w - w / 2 - 16, 33);
}

function drawDialogue(ctx, state) {
  const line = state.dialogueShown;
  const y = 596;
  ctx.fillStyle = 'rgba(18,10,30,0.92)';
  roundRect(ctx, 60, y, VIEW.w - 120, 84, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  roundRect(ctx, 60, y, VIEW.w - 120, 84, 12);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  if (line) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(line.who + ':', 84, y + 22);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '17px Georgia, serif';
    wrapText(ctx, line.text, 84, y + 52, VIEW.w - 168, 22);
    if (state.dialogue.length > 0) {
      ctx.fillStyle = '#ffd166';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('klik untuk lanjut ▸', VIEW.w - 84, y + 70);
    }
  } else {
    ctx.fillStyle = '#cbb8e8';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('Klik sebuah tempat atau orang untuk melihat, bicara, atau memakai benda.', 84, y + 42);
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lh;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}

function drawInventory(ctx, state) {
  const y = 692;
  ctx.fillStyle = 'rgba(18,10,30,0.88)';
  ctx.fillRect(0, y, VIEW.w, 108);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTARIS — klik benda untuk memilih, lalu klik tempat untuk memakai:', 18, y + 18);
  const slots = state.inventory;
  slots.forEach((id, i) => {
    const x = 18 + i * 190;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#ffd166' : '#2a1b4d';
    roundRect(ctx, x, y + 32, 176, 62, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#fff3d6' : '#6b4a8a';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, y + 32, 176, 62, 10);
    ctx.stroke();
    ctx.font = '26px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(ITEMS[id].glyph, x + 12, y + 64);
    ctx.fillStyle = selected ? '#1c0f2e' : '#fff3d6';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(itemName(id), x + 52, y + 56);
    ctx.fillStyle = selected ? '#5a3a10' : '#cbb8e8';
    ctx.font = '12px Georgia, serif';
    ctx.fillText(selected ? 'dipilih — klik tempat' : 'klik untuk memilih', x + 52, y + 78);
  });
  // hint + move counter, right side
  ctx.fillStyle = '#cbb8e8';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Langkah: ${state.moves}  •  [R] mulai ulang  •  [H] bantuan`, VIEW.w - 18, y + 18);
  ctx.fillText('Kursor menunjukkan apa yang bisa dilakukan di setiap tempat.', VIEW.w - 18, y + 40);
}

function drawToast(ctx, state, now) {
  if (!state.toast || now > state.toastUntil) return;
  ctx.font = 'bold 18px Georgia, serif';
  const w = ctx.measureText(state.toast).width + 36;
  ctx.fillStyle = 'rgba(255,209,102,0.95)';
  roundRect(ctx, (VIEW.w - w) / 2, 76, w, 40, 20);
  ctx.fill();
  ctx.fillStyle = '#1c0f2e';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast, VIEW.w / 2, 97);
}

function drawEnding(ctx, state) {
  ctx.fillStyle = 'rgba(18,10,30,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦ THE END ✦', VIEW.w / 2, 330);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Pasar Senja menyala lagi — tiga teka-teki, satu lentera,', VIEW.w / 2, 392);
  ctx.fillText('dan malam yang pulang.', VIEW.w / 2, 424);
  ctx.fillStyle = '#6ee7a0';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Teka-teki 3/3 selesai  •  Terima kasih sudah bermain!', VIEW.w / 2, 478);
}

function drawStartOverlay(ctx) {
  ctx.fillStyle = 'rgba(18,10,30,0.82)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(TITLE, VIEW.w / 2, 300);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('Sebuah petualangan point-and-click di pasar malam Indonesia.', VIEW.w / 2, 348);
  ctx.font = '17px Georgia, serif';
  ctx.fillText(HOOK_LINE, VIEW.w / 2, 392);
  ctx.fillStyle = '#6ee7a0';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('▶  KLIK DI MANA SAJA UNTUK MULAI  ◀', VIEW.w / 2, 452);
  ctx.fillStyle = '#cbb8e8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Klik tempat untuk melihat • klik benda di inventaris, lalu klik tempat untuk memakai • R = ulang', VIEW.w / 2, 500);
}

export function render(ctx, state, now, frozen) {
  const t = frozen ? 1200 : now;
  const lit = state.flags.lanternLit;
  drawSky(ctx, t, lit);
  // ground
  ctx.fillStyle = lit ? '#4a3220' : '#2e1c12';
  ctx.fillRect(0, 560, VIEW.w, 240);
  ctx.fillStyle = 'rgba(255,209,102,0.12)';
  for (let i = 0; i < 24; i++) ctx.fillRect((i * 53 + 20) % 1280, 580 + (i % 5) * 18, 26, 4);
  // stalls: kiosk left, Mina's stall centre, oil shelf right
  drawStall(ctx, 96, 300, 240, 260, '#c94f5e', state.flags.shutterOpen ? 'open' : 'locked');
  drawStall(ctx, 620, 300, 220, 260, '#3f8f5f', 'goods');
  // oil shelf
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(1020, 296, 196, 210);
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(1030, 340, 176, 10);
  ctx.fillRect(1030, 420, 176, 10);
  ctx.fillStyle = state.flags.keroseneTaken ? '#5a3a22' : '#3f6fb5';
  ctx.fillRect(1052, 300, 26, 40);
  ctx.fillRect(1090, 300, 26, 40);
  ctx.fillStyle = '#c94f5e';
  ctx.fillRect(1150, 380, 26, 40);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MINYAK', 1118, 490);
  // doormat
  ctx.fillStyle = state.flags.matSearched ? '#7a5c38' : '#a08050';
  roundRect(ctx, 150, 566, 150, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#5a4020';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('SELAMAT DATANG', 225, 584);
  // lantern post centre-left
  drawLanternPost(ctx, 480, 330, t, lit);
  // characters
  drawPerson(ctx, 470, 620, 1.0, { skin: '#f0c08a', hair: '#2b1a10', cloth: '#3f6fb5', pants: '#2b2b40' }, false);
  drawPerson(ctx, 730, 630, 1.0, { skin: '#e8b088', hair: '#6e6e6e', cloth: '#c94f5e', pants: '#3a2b40', shawl: '#ffd166' }, true);
  drawCat(ctx, state.flags.catFed ? 1000 : 930, 596, t, state.flags.catFed);
  // echo glow after a lantern use
  if (now - state.echoFlash < 1200) {
    ctx.fillStyle = `rgba(255,209,102,${0.25 * (1 - (now - state.echoFlash) / 1200)})`;
    ctx.fillRect(0, 64, VIEW.w, 520);
  }
  drawStringLights(ctx, t, lit);
  // hotspot outlines + labels (main three always labelled so the cover reads)
  drawHotspot(ctx, 'shutter', HOTSPOTS.shutter, state, t, true);
  drawHotspot(ctx, 'mina', HOTSPOTS.mina, state, t, true);
  drawHotspot(ctx, 'cat', HOTSPOTS.cat, state, t, true);
  if (state.flags.shutterOpen && !state.flags.matchTaken) drawHotspot(ctx, 'stall', HOTSPOTS.stall, state, t, true);
  if (state.hover === 'mat') drawHotspot(ctx, 'mat', HOTSPOTS.mat, state, t, true);
  if (state.hover === 'shelf') drawHotspot(ctx, 'shelf', HOTSPOTS.shelf, state, t, true);
  if (state.hover === 'lentera') drawHotspot(ctx, 'lentera', HOTSPOTS.lentera, state, t, true);
  drawHud(ctx, state);
  drawToast(ctx, state, now);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  // cursor verb near mouse
  if (state.hover && state.mouse) {
    const hs = HOTSPOTS[state.hover];
    ctx.fillStyle = '#1c0f2e';
    ctx.font = 'bold 14px Georgia, serif';
    const label = (state.selected ? `Pakai ${itemName(state.selected)}: ` : hs.verb + ': ') + hs.label;
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = 'rgba(255,243,214,0.95)';
    roundRect(ctx, state.mouse.x + 14, state.mouse.y - 12, w, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#1c0f2e';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, state.mouse.x + 22, state.mouse.y + 1);
  }
  if (state.flags.ending) drawEnding(ctx, state);
  if (!state.started) drawStartOverlay(ctx);
}
