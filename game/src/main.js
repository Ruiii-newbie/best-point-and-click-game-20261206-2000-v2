// main.js — one clear job: run the game. It boots the canvas, routes every
// click to the right puzzle rule, plays the tiny WebAudio chimes, and keeps
// the loop painting. The three puzzles are solved only through the story:
// a memory, a hungry cat, and a lantern that needs oil before fire.
import { VIEW, DIALOGUE, ITEMS } from './config.js';
import { createState, addItem, removeItem, hasItem, say, advanceDialogue, showToast } from './state.js';
import { render } from './render.js';
import { toGameCoords, hotspotAt, inventorySlotAt, inDialogueBox, cursorFor } from './input.js';
import { examineLine, echoMemory } from './dialogue.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const frozen = shot !== null; // screenshots render at a fixed moment, no flicker drift

const state = createState();
let audio = null;

function chime(kind) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { good: [523, 659, 784], bad: [196, 155], echo: [392, 523], click: [660] }[kind] || [440];
    notes.forEach((f, i) => {
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.08, audio.currentTime + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + i * 0.09 + 0.35);
      o.connect(g).connect(audio.destination);
      o.start(audio.currentTime + i * 0.09);
      o.stop(audio.currentTime + i * 0.09 + 0.4);
    });
  } catch { /* sound is decoration; the game plays silent when audio is blocked */ }
}

function solvePuzzle(n) {
  state.puzzlesDone = Math.max(state.puzzlesDone, n);
  chime('good');
}

function useItemOn(itemId, hotspotId) {
  const f = state.flags;
  // LANTERN ECHO: the lantern's first use on a thing reveals its memory.
  if (itemId === 'lentera') {
    state.echoFlash = performance.now();
    chime('echo');
    if (hotspotId === 'shutter' && !f.shutterEchoed) {
      f.shutterEchoed = true;
      say(state, echoMemory(state, 'shutter'));
    } else if (hotspotId === 'mina' && !f.minaEchoed) {
      f.minaEchoed = true;
      say(state, echoMemory(state, 'mina'));
    } else if (hotspotId === 'cat' && !f.catEchoed) {
      f.catEchoed = true;
      say(state, echoMemory(state, 'cat'));
    } else if (hotspotId === 'shelf') {
      say(state, [{ who: 'Lentera', text: 'Ingatan rak ini: minyak tanah — tapi kucing oren itu menjaganya.' }]);
    } else {
      say(state, [{ who: 'Lentera', text: 'Benda ini tidak menyimpan ingatan yang berguna.' }]);
    }
    state.selected = null;
    return;
  }
  if (itemId === 'kunci' && hotspotId === 'shutter' && !f.shutterOpen) {
    f.shutterOpen = true;
    solvePuzzle(1);
    say(state, DIALOGUE.shutterOpen);
    showToast(state, 'Teka-teki 1/3 selesai — Kios terbuka!', performance.now());
    state.selected = null;
    return;
  }
  if (itemId === 'ikan' && hotspotId === 'cat' && !f.catFed) {
    f.catFed = true;
    removeItem(state, 'ikan');
    solvePuzzle(2);
    say(state, DIALOGUE.catFed);
    showToast(state, 'Teka-teki 2/3 selesai — Si Oren pergi!', performance.now());
    state.selected = null;
    return;
  }
  if (itemId === 'minyak' && hotspotId === 'lentera') {
    // oil goes into the great lantern: same rule as using it on the inventory lantern
    if (useItemOnInventory('minyak', 'lentera')) return;
  }
  if (itemId === 'korek' && hotspotId === 'lentera') {
    if (useItemOnInventory('korek', 'lentera')) return;
  }
  say(state, DIALOGUE.wrongUse);
  chime('bad');
  state.selected = null;
}

function useItemOnInventory(itemId, targetId) {
  const f = state.flags;
  if (itemId === 'minyak' && targetId === 'lentera' && !f.lanternFueled) {
    f.lanternFueled = true;
    removeItem(state, 'minyak');
    say(state, DIALOGUE.lanternFueled);
    chime('good');
    state.selected = null;
    return true;
  }
  if (itemId === 'korek' && targetId === 'lentera' && f.lanternFueled && !f.lanternLit) {
    f.lanternLit = true;
    f.ending = true;
    removeItem(state, 'korek');
    solvePuzzle(3);
    say(state, DIALOGUE.lanternLit);
    showToast(state, 'Teka-teki 3/3 selesai — Pasar menyala!', performance.now());
    state.selected = null;
    return true;
  }
  if (itemId === 'korek' && targetId === 'lentera' && !f.lanternFueled) {
    say(state, DIALOGUE.lanternEmpty);
    state.selected = null;
    return true;
  }
  return false;
}

function clickHotspot(hotspotId) {
  const f = state.flags;
  state.moves++;
  if (state.selected) {
    useItemOn(state.selected, hotspotId);
    return;
  }
  switch (hotspotId) {
    case 'mat':
      if (f.shutterEchoed && !f.matSearched) {
        f.matSearched = true;
        addItem(state, 'kunci');
        say(state, DIALOGUE.matKey);
        chime('good');
      } else {
        say(state, examineLine(state, 'mat'));
      }
      return;
    case 'shelf':
      if (f.catFed && !f.keroseneTaken) {
        f.keroseneTaken = true;
        addItem(state, 'minyak');
        say(state, DIALOGUE.shelfTaken);
        chime('good');
      } else {
        say(state, examineLine(state, 'shelf'));
      }
      return;
    case 'stall':
      if (f.shutterOpen && !f.matchTaken) {
        f.matchTaken = true;
        addItem(state, 'korek');
        say(state, DIALOGUE.stallMatch);
        chime('good');
      } else {
        say(state, examineLine(state, 'stall'));
      }
      return;
    default:
      say(state, examineLine(state, hotspotId));
  }
}

function handleClick(x, y) {
  if (!state.started) {
    state.started = true;
    say(state, DIALOGUE.intro);
    chime('click');
    return;
  }
  if (state.flags.ending) return; // the ending rests; R restarts
  if (state.dialogueShown && inDialogueBox(x, y)) {
    advanceDialogue(state);
    return;
  }
  if (state.dialogueShown) {
    // clicking anywhere else also steps the dialogue forward first
    advanceDialogue(state);
    if (state.dialogueShown) return;
  }
  const slot = inventorySlotAt(x, y, state.inventory.length);
  if (slot >= 0) {
    const id = state.inventory[slot];
    if (state.selected && state.selected !== id) {
      if (useItemOnInventory(state.selected, id)) return;
      say(state, DIALOGUE.wrongUse);
      state.selected = null;
      return;
    }
    state.selected = state.selected === id ? null : id;
    chime('click');
    return;
  }
  const hotspot = hotspotAt(state, x, y);
  if (hotspot) {
    clickHotspot(hotspot);
    return;
  }
  state.selected = null;
}

canvas.addEventListener('mousemove', (e) => {
  const p = toGameCoords(canvas, e.clientX, e.clientY);
  state.mouse = p;
  state.hover = hotspotAt(state, p.x, p.y);
  canvas.style.cursor = cursorFor(state, p.x, p.y);
});
canvas.addEventListener('click', (e) => {
  const p = toGameCoords(canvas, e.clientX, e.clientY);
  handleClick(p.x, p.y);
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'r' || e.key === 'R') {
    const fresh = createState();
    Object.assign(state, fresh);
    if (shot) applyShot(state, shot);
    else say(state, DIALOGUE.intro);
  }
  if (e.key === 'h' || e.key === 'H') {
    say(state, [{ who: 'Bu Mina', text: 'Ingat: Lentera melihat ingatan. Kunci di bawah tikar, ikan untuk kucing, minyak lalu api.' }]);
  }
  if (e.key === ' ' || e.key === 'Enter') {
    if (!state.started) handleClick(VIEW.w / 2, VIEW.h / 2);
    else if (state.dialogueShown) advanceDialogue(state);
  }
});

// Deterministic screenshot states, then the live game.
if (shot) {
  applyShot(state, shot);
} else {
  say(state, DIALOGUE.intro);
}

// Exposed for the maker's own playthrough test: window.__game.clickAt(x, y)
// drives the same handlers a real player uses. Nothing here fetches or posts.
window.__game = {
  state,
  clickAt(x, y) { handleClick(x, y); },
  key(k) { window.dispatchEvent(new KeyboardEvent('keydown', { key: k })); },
};

// The loop: paint, and keep the dialogue box honest about its own queue.
function frame(now) {
  render(ctx, state, now, frozen);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
