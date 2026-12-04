// Vowel Thief v2 — the words.
// 160 common English words, 16 themes × 10, each with a short clue so the
// player can work out the word from its consonant skeleton. Every word is
// 4–9 letters, A–Z only, has at least two vowels, and appears exactly once.
// The first 12 themes are the campaign levels; all 16 feed Endless and Daily.

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

export function isVowel(ch) {
  return VOWELS.includes(ch);
}

/** Indices of the vowels in `word`, in reading order. */
export function vowelSlots(word) {
  const slots = [];
  for (let i = 0; i < word.length; i += 1) {
    if (isVowel(word[i])) slots.push(i);
  }
  return slots;
}

/**
 * The skeleton of a word: consonants shown, vowels hidden.
 * Returns an array of tiles: { ch, hidden }.
 */
export function skeleton(word) {
  return [...word].map((ch) => ({ ch, hidden: isVowel(ch) }));
}

/** Small deterministic PRNG (mulberry32) so daily games and screenshots repeat. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher-Yates shuffle with a supplied random function. Returns a new array. */
export function shuffle(list, rand) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A date-based seed, so everyone plays the same Daily words on the same day. */
export function dailySeed(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

export const THEMES = [
  {
    id: 'animals',
    name: 'Animals',
    words: [
      { w: 'ELEPHANT', hint: 'Largest land animal, with a trunk' },
      { w: 'GIRAFFE', hint: 'The longest neck in the animal kingdom' },
      { w: 'DOLPHIN', hint: 'Clever sea mammal that loves to leap' },
      { w: 'PENGUIN', hint: 'Flightless bird that waddles on ice' },
      { w: 'LEOPARD', hint: 'Spotted big cat, fast up a tree' },
      { w: 'OCTOPUS', hint: 'Eight arms and three hearts' },
      { w: 'BUFFALO', hint: 'Horned grazer of the plains' },
      { w: 'RACCOON', hint: 'Masked bandit of the bins' },
      { w: 'SPARROW', hint: 'Common little garden bird' },
      { w: 'HAMSTER', hint: 'Pet that stuffs its cheeks' },
    ],
  },
  {
    id: 'food',
    name: 'Food & Drink',
    words: [
      { w: 'CHOCOLATE', hint: 'Sweet cocoa treat in a bar' },
      { w: 'SPAGHETTI', hint: 'Long pasta, twirled on a fork' },
      { w: 'AVOCADO', hint: 'Green creamy fruit on toast' },
      { w: 'CINNAMON', hint: 'Warm spice for buns and apples' },
      { w: 'PINEAPPLE', hint: 'Spiky tropical fruit, sweet inside' },
      { w: 'SANDWICH', hint: 'Filling held between two slices' },
      { w: 'POPCORN', hint: 'Popping snack for movie night' },
      { w: 'BROCCOLI', hint: 'Green vegetable shaped like a tree' },
      { w: 'PANCAKE', hint: 'Flat breakfast cake with syrup' },
      { w: 'MUSTARD', hint: 'Yellow condiment for hot dogs' },
    ],
  },
  {
    id: 'science',
    name: 'Science',
    words: [
      { w: 'GRAVITY', hint: 'What goes up must come down' },
      { w: 'MAGNET', hint: 'It attracts iron and points north' },
      { w: 'VOLCANO', hint: 'Erupting mountain of fire and ash' },
      { w: 'NEUTRON', hint: 'Neutral particle in an atom' },
      { w: 'TELESCOPE', hint: 'Tube that brings far stars close' },
      { w: 'MOLECULE', hint: 'Tiny building block of everything' },
      { w: 'FOSSIL', hint: 'Ancient remains turned to stone' },
      { w: 'OXYGEN', hint: 'The gas we breathe to live' },
      { w: 'ECLIPSE', hint: 'When the sun or moon hides' },
      { w: 'PLANET', hint: 'A world that orbits a star' },
    ],
  },
  {
    id: 'places',
    name: 'Places',
    words: [
      { w: 'LIBRARY', hint: 'House of books, quiet please' },
      { w: 'AIRPORT', hint: 'Where planes leave and land' },
      { w: 'MUSEUM', hint: 'Old treasures on show' },
      { w: 'BAKERY', hint: 'Bread is baked here every morning' },
      { w: 'CASTLE', hint: "A king's stone home with towers" },
      { w: 'MARKET', hint: 'Stalls, bargains and fresh produce' },
      { w: 'HARBOUR', hint: 'Boats rest here out of the storm' },
      { w: 'STADIUM', hint: 'Crowds watch the big game here' },
      { w: 'VILLAGE', hint: 'A small country town' },
      { w: 'ISLAND', hint: 'Land surrounded by sea' },
    ],
  },
  {
    id: 'music',
    name: 'Music',
    words: [
      { w: 'GUITAR', hint: 'Six strings, strummed or plucked' },
      { w: 'TRUMPET', hint: 'Brass blast with three valves' },
      { w: 'MELODY', hint: 'A tune you can hum' },
      { w: 'HARMONY', hint: 'Notes that sound good together' },
      { w: 'VIOLIN', hint: 'Bowed strings, held under the chin' },
      { w: 'CONCERT', hint: 'A night of live music' },
      { w: 'CHORUS', hint: 'The part everyone sings along to' },
      { w: 'BANJO', hint: 'Twangy strings, five of them' },
      { w: 'PIANO', hint: 'Eighty-eight keys, black and white' },
      { w: 'DRUMMER', hint: 'The one who keeps the beat' },
    ],
  },
  {
    id: 'sport',
    name: 'Sport',
    words: [
      { w: 'MARATHON', hint: 'A 26-mile run, not a sprint' },
      { w: 'KEEPER', hint: 'Last line of defence in goal' },
      { w: 'ATHLETE', hint: 'Runs, jumps and throws for medals' },
      { w: 'CHAMPION', hint: 'The one who wins it all' },
      { w: 'LEAGUE', hint: 'Teams play each other all season' },
      { w: 'REFEREE', hint: 'Blows the whistle, keeps the rules' },
      { w: 'RACER', hint: 'Fastest to the finish line' },
      { w: 'STRIKER', hint: 'Scores the goals up front' },
      { w: 'MEDALIST', hint: 'A podium finisher' },
      { w: 'SURFBOARD', hint: 'It rides the waves' },
    ],
  },
  {
    id: 'nature',
    name: 'Nature',
    words: [
      { w: 'RAINBOW', hint: 'Colour arc after the rain' },
      { w: 'THUNDER', hint: 'The sky’s drum roll after lightning' },
      { w: 'MEADOW', hint: 'A grassy field full of flowers' },
      { w: 'GLACIER', hint: 'A slow river of ice' },
      { w: 'DESERT', hint: 'Dry sandy waste, hot by day' },
      { w: 'WATERFALL', hint: 'A river drops over a cliff' },
      { w: 'SUNSET', hint: 'The day’s last colours' },
      { w: 'FOREST', hint: 'Many trees standing together' },
      { w: 'LIGHTNING', hint: 'The sky’s electric flash' },
      { w: 'SEASHORE', hint: 'Where the land meets the sea' },
    ],
  },
  {
    id: 'everyday',
    name: 'Everyday',
    words: [
      { w: 'UMBRELLA', hint: 'Your shield against the rain' },
      { w: 'BACKPACK', hint: 'Carried on your shoulders' },
      { w: 'KEYBOARD', hint: 'Letters at your fingertips' },
      { w: 'LANTERN', hint: 'A light in a little box' },
      { w: 'MIRROR', hint: 'It shows your face' },
      { w: 'BLANKET', hint: 'A warm cover for cold nights' },
      { w: 'SCISSORS', hint: 'They cut paper, two blades' },
      { w: 'CANDLE', hint: 'A wax light with a flame' },
      { w: 'WINDOW', hint: 'Glass set into a wall' },
      { w: 'PILLOW', hint: 'A soft rest for your head' },
    ],
  },
  {
    id: 'space',
    name: 'Space',
    words: [
      { w: 'ROCKET', hint: 'It blasts off to the stars' },
      { w: 'COMET', hint: 'Icy traveller with a bright tail' },
      { w: 'GALAXY', hint: 'A huge swirl of stars' },
      { w: 'ORBIT', hint: 'The path a moon takes' },
      { w: 'NEBULA', hint: 'A glowing cloud where stars are born' },
      { w: 'METEOR', hint: 'A shooting star burning up' },
      { w: 'COSMOS', hint: 'The whole universe' },
      { w: 'LUNAR', hint: 'To do with the moon' },
      { w: 'SATURN', hint: 'Ringed planet, sixth from the sun' },
      { w: 'ASTEROID', hint: 'Rocky wanderer between Mars and Jupiter' },
    ],
  },
  {
    id: 'ocean',
    name: 'Ocean',
    words: [
      { w: 'CORAL', hint: 'Tiny builders of reefs' },
      { w: 'ANCHOR', hint: 'It holds a ship in place' },
      { w: 'SAILOR', hint: 'One who works on a ship' },
      { w: 'TIDAL', hint: 'To do with the tides' },
      { w: 'PEARL', hint: 'A gem grown inside a shell' },
      { w: 'LAGOON', hint: 'A shallow pool by the sea' },
      { w: 'SEAGULL', hint: 'Noisy bird of the shore' },
      { w: 'WHALE', hint: 'The largest animal in the sea' },
      { w: 'TURTLE', hint: 'Slow swimmer with a shell' },
      { w: 'PELICAN', hint: 'Bird with a big beak pouch' },
    ],
  },
  {
    id: 'body',
    name: 'Body',
    words: [
      { w: 'ELBOW', hint: 'The bend in your arm' },
      { w: 'SHOULDER', hint: 'It carries your arm' },
      { w: 'FINGER', hint: 'You have ten of these' },
      { w: 'HEART', hint: 'It beats in your chest' },
      { w: 'MUSCLE', hint: 'It pulls to move you' },
      { w: 'ANKLE', hint: 'Where foot meets leg' },
      { w: 'BRAIN', hint: 'The thinker in your head' },
      { w: 'THROAT', hint: 'Food and air pass here' },
      { w: 'STOMACH', hint: 'It digests your lunch' },
      { w: 'SKELETON', hint: 'The frame inside you' },
    ],
  },
  {
    id: 'school',
    name: 'School',
    words: [
      { w: 'PENCIL', hint: 'It writes in grey lines' },
      { w: 'RULER', hint: 'It measures and draws straight' },
      { w: 'TEACHER', hint: 'They teach the class' },
      { w: 'LESSON', hint: 'A class you learn from' },
      { w: 'ERASER', hint: 'It rubs pencil away' },
      { w: 'NOTEBOOK', hint: 'Pages for your notes' },
      { w: 'STUDENT', hint: 'One who learns' },
      { w: 'PRINCIPAL', hint: 'The head of the school' },
      { w: 'GYMNASIUM', hint: 'Hall for sport and games' },
      { w: 'HOMEWORK', hint: 'Schoolwork done at home' },
    ],
  },
  {
    id: 'jobs',
    name: 'Jobs',
    words: [
      { w: 'DOCTOR', hint: 'They make sick people well' },
      { w: 'BAKER', hint: 'They bake your bread' },
      { w: 'PILOT', hint: 'They fly the plane' },
      { w: 'FARMER', hint: 'They grow your food' },
      { w: 'ARTIST', hint: 'They paint and draw' },
      { w: 'SINGER', hint: 'Their voice is their job' },
      { w: 'LAWYER', hint: 'They argue in court' },
      { w: 'PLUMBER', hint: 'They fix leaks and pipes' },
      { w: 'ACTOR', hint: 'They play a part on stage' },
      { w: 'NURSE', hint: 'They care for the sick' },
    ],
  },
  {
    id: 'weather',
    name: 'Weather',
    words: [
      { w: 'CLOUD', hint: 'A white puff in the sky' },
      { w: 'SNOWFLAKE', hint: 'A tiny crystal of ice' },
      { w: 'BREEZE', hint: 'A gentle wind' },
      { w: 'HURRICANE', hint: 'A giant spinning storm' },
      { w: 'DROUGHT', hint: 'A long time without rain' },
      { w: 'HUMID', hint: 'Damp, sticky air' },
      { w: 'SLEET', hint: 'Rain mixed with ice' },
      { w: 'SEASON', hint: 'Spring, summer, autumn, winter' },
      { w: 'SUNSHINE', hint: 'Bright light from the sun' },
      { w: 'TORNADO', hint: 'A twisting funnel of wind' },
    ],
  },
  {
    id: 'transport',
    name: 'Transport',
    words: [
      { w: 'BICYCLE', hint: 'Two wheels and pedals' },
      { w: 'TRAIN', hint: 'It runs on rails' },
      { w: 'SUBWAY', hint: 'An underground train' },
      { w: 'SAILBOAT', hint: 'A boat with sails' },
      { w: 'SCOOTER', hint: 'Two wheels, stand and ride' },
      { w: 'CARRIAGE', hint: 'A train car for passengers' },
      { w: 'VEHICLE', hint: 'Anything that carries you' },
      { w: 'JETSKI', hint: 'A small sea scooter' },
      { w: 'CRUISE', hint: 'A holiday voyage by ship' },
      { w: 'PARACHUTE', hint: 'It slows your fall from the sky' },
    ],
  },
  {
    id: 'garden',
    name: 'Garden',
    words: [
      { w: 'FLOWER', hint: 'It blooms in spring' },
      { w: 'GARDEN', hint: 'Where plants grow' },
      { w: 'TULIP', hint: 'A spring bulb flower' },
      { w: 'DAISY', hint: 'A white-petalled flower' },
      { w: 'CARROT', hint: 'An orange root vegetable' },
      { w: 'TOMATO', hint: 'Red fruit for salads' },
      { w: 'POTATO', hint: 'It grows underground' },
      { w: 'SPROUT', hint: 'A young plant just poking up' },
      { w: 'SEEDLING', hint: 'A baby plant' },
      { w: 'WATERING', hint: 'Giving plants a drink' },
    ],
  },
];

/** Every word in every theme, flattened, each tagged with its theme. */
export function allWords() {
  const out = [];
  for (const theme of THEMES) {
    for (const entry of theme.words) out.push({ ...entry, theme: theme.name, themeId: theme.id });
  }
  return out;
}

/**
 * Words for a campaign level: `count` words from theme `themeIndex`, shuffled.
 * A campaign level is one theme, five words.
 */
export function levelWords(themeIndex, count, rand) {
  const theme = THEMES[themeIndex % THEMES.length];
  const picked = shuffle(theme.words, rand).slice(0, count);
  return picked.map((entry) => ({ ...entry, theme: theme.name, themeId: theme.id }));
}

/**
 * Words for a Boss Heist level: the theme's longest words first (7+ letters),
 * shuffled, topped up with the next-longest words when a theme has fewer
 * than `count` long words.
 */
export function bossLevelWords(themeIndex, count, rand) {
  const theme = THEMES[themeIndex % THEMES.length];
  const long = theme.words.filter((entry) => entry.w.length >= 7);
  const rest = theme.words
    .filter((entry) => entry.w.length < 7)
    .sort((a, b) => b.w.length - a.w.length);
  const picked = shuffle(long, rand).concat(shuffle(rest, rand)).slice(0, count);
  return picked.map((entry) => ({ ...entry, theme: theme.name, themeId: theme.id }));
}

/** Words for Endless mode: all themes shuffled together. */
export function endlessWords(rand) {
  return shuffle(allWords(), rand);
}

/** Words for the Daily: 10 words, the same for everyone on the same day. */
export function dailyWords(date = new Date()) {
  const rand = mulberry32(dailySeed(date));
  return shuffle(allWords(), rand).slice(0, 10);
}
