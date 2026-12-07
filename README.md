# Lentera Terakhir di Pasar Senja

An original point-and-click adventure for the make.fun bounty
`best-point-and-click-game-20261206-2000`. One night-market scene in
Indonesia, played with keyboard and mouse in a desktop browser, fully
offline: every asset is drawn on canvas, every sound is a WebAudio chime,
no network request anywhere.

## The hook: LANTERN ECHO

Every object can be used twice. Use the Lantern on a thing once and it
shows you its memory; use what you learned to change it. The shutter
remembers where its key hides, Bu Mina remembers the cat, the cat
remembers the smell of fried fish.

## The three puzzles

1. **The locked kiosk** — echo the shutter with the Lantern, lift the
   doormat, take the Brass Key, open the kiosk (inside: a box of matches).
2. **The hungry cat** — Si Oren guards the oil shelf. Give him the Fried
   Fish and he leaves; take the Kerosene.
3. **The great lantern** — pour the Kerosene into the Lantern, then light
   it with the Matches. The market glows again: THE END.

Bu Mina remembers what you did — her dialogue changes after each puzzle.

## How to play

- Click a place or a person to look, talk, or take.
- Click an inventory item to pick it up, then click a place to use it there.
- Click the dialogue box (or press Space) to step through a conversation.
- `R` restarts, `H` asks Bu Mina for a hint.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are deterministic states of the real game:
`?shot=play` (cover, mid-gameplay 2/3), `?shot=dialogue`,
`?shot=puzzle` (puzzle solved), `?shot=end` (the ending).

## License

MIT — see LICENSE.
