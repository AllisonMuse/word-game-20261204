// Vowel Thief v3 — the heist tools.
// Before a run the player picks one tool for the job. A tool is a small,
// honest edge — never a free win — and it is shown on the play screen so
// the choice stays visible while the clock runs.

export const TOOLS = [
  {
    id: 'lockpick',
    name: 'Lockpick',
    icon: '🔓',
    desc: 'The first vowel of every word is already picked open for you.',
    effect: 'First vowel of each word revealed free',
  },
  {
    id: 'getaway',
    name: 'Getaway Car',
    icon: '🚗',
    desc: 'A fast car idling outside: +8 seconds on every word.',
    effect: '+8 seconds per word',
  },
  {
    id: 'smokebomb',
    name: 'Smoke Bomb',
    icon: '💨',
    desc: 'One skip per level that keeps your combo — vanish, no penalty.',
    effect: 'One combo-safe skip per level',
  },
  {
    id: 'goldentouch',
    name: 'Golden Touch',
    icon: '✨',
    desc: 'Everything you steal turns to gold: +5 gold per solved word.',
    effect: '+5 gold per solved word',
  },
];

export function toolById(id) {
  return TOOLS.find((tool) => tool.id === id) ?? TOOLS[0];
}
