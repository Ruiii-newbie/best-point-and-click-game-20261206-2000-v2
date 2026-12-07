// state.js — one clear job: hold the game state, the inventory and Bu Mina's
// memory of what the player has already done.
import { ITEMS } from './config.js';

export function createState() {
  return {
    started: false,
    puzzlesDone: 0,
    flags: {
      shutterEchoed: false,
      shutterOpen: false,
      matSearched: false,
      minaEchoed: false,
      catEchoed: false,
      catFed: false,
      keroseneTaken: false,
      matchTaken: false,
      lanternFueled: false,
      lanternLit: false,
      ending: false,
    },
    inventory: ['lentera', 'ikan'],
    selected: null, // inventory id currently held, or null
    dialogue: [], // queue of {who, text}
    dialogueShown: null, // current line {who, text}
    toast: '',
    toastUntil: 0,
    hover: null, // hotspot id under the cursor
    echoFlash: 0, // timestamp of the last lantern echo, for the glow effect
    moves: 0, // clicks so far, shown as a quiet pace counter
  };
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selected === id) state.selected = null;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}

// Bu Mina remembers: her greeting changes with the player's progress.
export function minaMood(state) {
  if (state.puzzlesDone >= 2) return 'afterTwo';
  if (state.puzzlesDone >= 1) return 'afterOne';
  return 'idle';
}

export function objectiveText(state) {
  if (state.flags.ending) return '3/3 — Pasar menyala!';
  return `Teka-teki ${state.puzzlesDone}/3 — ${['Buka kios yang terkunci', 'Bujuk Si Oren pergi dari rak', 'Nyalakan lentera pasar'][state.puzzlesDone]}`;
}

export function say(state, lines) {
  state.dialogue = [...lines];
  state.dialogueShown = state.dialogue.shift() || null;
}

export function advanceDialogue(state) {
  if (state.dialogue.length > 0) {
    state.dialogueShown = state.dialogue.shift();
    return true;
  }
  state.dialogueShown = null;
  return false;
}

export function showToast(state, text, now) {
  state.toast = text;
  state.toastUntil = now + 2600;
}
