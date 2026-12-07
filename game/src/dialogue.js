// dialogue.js — one clear job: choose what people (and objects) say.
// Bu Mina remembers what the player did: her lines change after each puzzle,
// and the lantern's echo reveals an object's memory the first time it is used.
import { DIALOGUE } from './config.js';
import { minaMood } from './state.js';

export function minaGreeting(state) {
  const mood = minaMood(state);
  if (mood === 'afterTwo') return DIALOGUE.minaAfterTwo;
  if (mood === 'afterOne') return DIALOGUE.minaAfterOne;
  return DIALOGUE.minaIdle;
}

export function echoMemory(state, hotspotId) {
  if (hotspotId === 'shutter') return DIALOGUE.shutterEcho;
  if (hotspotId === 'mina') return DIALOGUE.minaEcho;
  if (hotspotId === 'cat') return DIALOGUE.catEcho;
  return DIALOGUE.wrongUse;
}

export function examineLine(state, hotspotId) {
  switch (hotspotId) {
    case 'shutter':
      return state.flags.shutterOpen ? DIALOGUE.shutterOpen : DIALOGUE.shutterLocked;
    case 'mat':
      return state.flags.matSearched
        ? [{ who: 'Raka', text: 'Tikar itu sudah kosong — kuncinya sudah di tanganku.' }]
        : [{ who: 'Raka', text: 'Tikar usang. Ada sesuatu yang mengganjal di bawahnya…' }];
    case 'mina':
      return minaGreeting(state);
    case 'cat':
      return state.flags.catFed
        ? [{ who: 'Si Oren', text: 'Meong. (Si Oren sudah kenyang dan pergi bermain.)' }]
        : DIALOGUE.catHungry;
    case 'shelf':
      return state.flags.catFed ? DIALOGUE.shelfTaken : DIALOGUE.shelfBlocked;
    case 'stall':
      return state.flags.matchTaken
        ? [{ who: 'Raka', text: 'Kios sudah terbuka. Korek apinya sudah di sakuku.' }]
        : DIALOGUE.stallMatch;
    case 'lentera':
      return state.flags.lanternLit
        ? [{ who: 'Raka', text: 'Lentera pasar menyala hangat. Malam ini milik kita.' }]
        : state.flags.lanternFueled
          ? [{ who: 'Raka', text: 'Lenteranya sudah berisi minyak. Tinggal api.' }]
          : DIALOGUE.lanternEmpty;
    default:
      return DIALOGUE.wrongUse;
  }
}
