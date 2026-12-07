// shots.js — one clear job: deterministic screenshot states. Each ?shot=
// value rebuilds the exact mid-game state the screenshots show, so a render
// is reproducible and is a real state of the game, never a staged mock.
import { DIALOGUE } from './config.js';
import { addItem, say } from './state.js';

export function applyShot(state, shot) {
  state.started = true;
  if (shot === 'play') {
    // Cover: mid-gameplay, 2 of 3 puzzles done, Bu Mina speaking, inventory full.
    state.puzzlesDone = 2;
    state.flags.shutterOpen = true;
    state.flags.shutterEchoed = true;
    state.flags.matSearched = true;
    state.flags.catFed = true;
    state.flags.keroseneTaken = true;
    state.flags.matchTaken = true;
    addItem(state, 'kunci');
    addItem(state, 'minyak');
    addItem(state, 'korek');
    state.inventory = ['lentera', 'ikan', 'kunci', 'minyak', 'korek'];
    state.selected = 'minyak';
    say(state, DIALOGUE.minaAfterTwo);
  } else if (shot === 'dialogue') {
    // Dialogue + active hotspot: puzzle 1 done, the lantern echo on Bu Mina.
    state.puzzlesDone = 1;
    state.flags.shutterOpen = true;
    state.flags.shutterEchoed = true;
    state.flags.matSearched = true;
    state.flags.matchTaken = true;
    addItem(state, 'kunci');
    addItem(state, 'korek');
    state.inventory = ['lentera', 'ikan', 'kunci', 'korek'];
    state.selected = 'lentera';
    state.hover = 'mina';
    state.echoFlash = performance.now();
    say(state, DIALOGUE.minaEcho);
  } else if (shot === 'puzzle') {
    // Puzzle solved: the cat just ate, the kerosene is in hand.
    state.puzzlesDone = 2;
    state.flags.shutterOpen = true;
    state.flags.shutterEchoed = true;
    state.flags.matSearched = true;
    state.flags.catFed = true;
    state.flags.catEchoed = true;
    state.flags.keroseneTaken = true;
    state.flags.matchTaken = true;
    addItem(state, 'kunci');
    addItem(state, 'minyak');
    addItem(state, 'korek');
    state.inventory = ['lentera', 'kunci', 'minyak', 'korek'];
    state.selected = 'minyak';
    state.hover = 'shelf';
    say(state, DIALOGUE.catFed);
  } else if (shot === 'end') {
    // Ending: lantern lit, market glowing, 3/3 complete.
    state.puzzlesDone = 3;
    state.flags.shutterOpen = true;
    state.flags.shutterEchoed = true;
    state.flags.matSearched = true;
    state.flags.catFed = true;
    state.flags.keroseneTaken = true;
    state.flags.matchTaken = true;
    state.flags.lanternFueled = true;
    state.flags.lanternLit = true;
    state.flags.ending = true;
    addItem(state, 'kunci');
    addItem(state, 'minyak');
    addItem(state, 'korek');
    state.inventory = ['lentera', 'kunci', 'minyak', 'korek'];
    say(state, DIALOGUE.ending);
  } else {
    // default: fresh start, intro dialogue already spoken
    say(state, DIALOGUE.intro);
  }
  return state;
}
