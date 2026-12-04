// Vowel Thief v2 — the screenshot scenes behind ?shot=start|play|end.
// Each scene plays the real game forward from a fresh start with a fixed
// seed, steered by a simple autopilot that types the right vowels, so the
// frame is what a short game really looks like and the same seed always
// gives the same frame. The clock is frozen afterwards so the shot is stable.
// Effects are silenced (quietFx) so confetti and toasts never blur a shot.

/** Type every vowel of the current word, in order, with no mistakes. */
function solveCurrentWord(game) {
  const word = game.word.w;
  for (const index of game.slots) game.typeVowel(word[index]);
}

/**
 * Stage the named scene (start, play or end; any other name is start) and
 * return the screen to show. The game is left paused so the frame is still.
 */
export function stageShot(name, game) {
  game.quietFx = true;
  game.paused = false;
  if (name !== 'play' && name !== 'end') {
    game.quitToTitle();
    game.paused = true;
    return 'title';
  }
  game.startCampaign(1);
  if (name === 'play') {
    // Solve the first word, then start the second and type its first vowel,
    // so the frame shows a word half-restored, a streak and a score.
    solveCurrentWord(game);
    const second = game.word.w;
    game.typeVowel(second[game.slots[0]]);
    game.timeLeft = 18;
    game.paused = true;
    return 'playing';
  }
  // End: solve the whole first level, so the frame is the level-complete card.
  while (game.screen === 'playing') solveCurrentWord(game);
  game.paused = true;
  return game.screen;
}
