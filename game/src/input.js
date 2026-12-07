// input.js — one clear job: turn mouse and keyboard events into game
// coordinates and hit tests (which hotspot, which inventory slot, which box).
import { VIEW, HOTSPOTS } from './config.js';

export function toGameCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW.w,
    y: ((clientY - rect.top) / rect.height) * VIEW.h,
  };
}

export function hotspotAt(state, x, y) {
  // the open stall interior only exists once the shutter is open
  const order = ['cat', 'mina', 'shelf', 'stall', 'shutter', 'mat', 'lentera'];
  for (const id of order) {
    if (id === 'stall' && !state.flags.shutterOpen) continue;
    if (id === 'mat' && state.flags.matSearched) continue;
    const r = HOTSPOTS[id];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return id;
  }
  return null;
}

export function inventorySlotAt(x, y, count) {
  const top = 692 + 32;
  if (y < top || y > top + 62) return -1;
  for (let i = 0; i < count; i++) {
    const sx = 18 + i * 190;
    if (x >= sx && x <= sx + 176) return i;
  }
  return -1;
}

export function inDialogueBox(x, y) {
  return x >= 60 && x <= VIEW.w - 60 && y >= 596 && y <= 680;
}

export function cursorFor(state, x, y) {
  if (inDialogueBox(x, y)) return 'pointer';
  if (inventorySlotAt(x, y, state.inventory.length) >= 0) return 'pointer';
  if (hotspotAt(state, x, y)) return 'pointer';
  return 'default';
}
