// Vowel Thief v3 — the screenshot scenes behind ?shot=start|play|end|boss.
// Each scene plays the real game forward from a fresh start with a fixed
// seed, steered by a simple autopilot that types the right vowels, so the
// frame is what a short game really looks like and the same seed always
// gives the same frame. The clock is frozen afterwards so the shot is stable.
// Effects are silenced (quietFx) so confetti and toasts never blur a shot.

/** Type every vowel of the current word, in order, with no mistakes.
 * Types the vowel for the next empty slot each time, so a Lockpick
 * pre-fill (first vowel already open) never makes the autopilot mistype.
 * Stops as soon as the word is solved, so it never runs on into the
 * next word — endless mode has no last word, and a play scene must stop
 * mid-level rather than finishing it. */
function solveCurrentWord(game) {
  const before = game.wordsSolved;
  while (game.nextSlot() !== -1 && game.wordsSolved === before) {
    const word = game.word.w;
    if (!game.typeVowel(word[game.slots[game.nextSlot()]])) break;
  }
}

/** Solve words until the current word has at least 3 vowel slots, then
 * type one of its vowels, so the frame shows a word half-restored with
 * feedback. A 2-slot word would be finished by the single typed vowel,
 * so those are solved first instead. */
function typeIntoLongWord(game) {
  let guard = 0;
  while (game.screen === 'playing' && game.slots.length < 3 && guard < 8) {
    solveCurrentWord(game);
    guard += 1;
  }
  if (game.screen === 'playing') {
    const word = game.word.w;
    game.typeVowel(word[game.slots[game.nextSlot()]]);
  }
}

/** Solve the first word (for a streak and a score), then type one vowel
 * into a later word that has room for it. */
function solveThenType(game) {
  solveCurrentWord(game);
  typeIntoLongWord(game);
}

/**
 * Stage the named scene (start, play, end or boss; any other name is start)
 * and return the screen to show. The game is left paused so the frame is still.
 */
export function stageShot(name, game) {
  game.quietFx = true;
  game.paused = false;
  if (name !== 'play' && name !== 'end' && name !== 'boss') {
    game.quitToTitle();
    game.paused = true;
    return 'title';
  }
  game.startCampaign(1);
  if (name === 'boss') {
    // Jump to the first Boss Heist (level 4, Places), solve the first long
    // word and start the second, so the frame shows the boss badge, the
    // tool chip, a long word half-restored and a short clock.
    game.beginLevel(3);
    solveThenType(game);
    game.timeLeft = 15;
    game.paused = true;
    return 'playing';
  }
  if (name === 'play') {
    // Solve the first word, then start the second and type its first vowel,
    // so the frame shows a word half-restored, a streak and a score.
    solveThenType(game);
    game.timeLeft = 18;
    game.paused = true;
    return 'playing';
  }
  // End: solve the whole first level, so the frame is the level-complete card.
  while (game.screen === 'playing') solveCurrentWord(game);
  game.paused = true;
  return game.screen;
}
