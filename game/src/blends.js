// The blends BLEND IT! plays with: every entry is two everyday words and the one word
// they melt into, plus a one-line clue for the melted word. All blends are common English
// portmanteaus; none is invented for this game, so every round has a real answer a player
// can know. Sorted roughly easy to hard by the length of the melted word.

/** Pick `count` different blends for one game, shuffled with the game's own random. */
export function dealBlends(random, count) {
  const deck = BLENDS.slice();
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const held = deck[i];
    deck[i] = deck[j];
    deck[j] = held;
  }
  return deck.slice(0, Math.min(count, deck.length));
}

export const BLENDS = [
  { a: 'smoke', b: 'fog', word: 'smog', clue: 'Dirty air hanging over a city' },
  { a: 'web', b: 'log', word: 'blog', clue: 'An online journal' },
  { a: 'video', b: 'blog', word: 'vlog', clue: 'A diary you watch, not read' },
  { a: 'spoon', b: 'fork', word: 'spork', clue: 'One utensil, two jobs' },
  { a: 'motor', b: 'hotel', word: 'motel', clue: 'A roadside place to sleep' },
  { a: 'frozen', b: 'yogurt', word: 'froyo', clue: "Ice cream's tangy cousin" },
  { a: 'zebra', b: 'horse', word: 'zorse', clue: 'Stripes on a horse' },
  { a: 'lion', b: 'tiger', word: 'liger', clue: 'The biggest big cat of all' },
  { a: 'tiger', b: 'lion', word: 'tigon', clue: "A liger's mirror image" },
  { a: 'electronic', b: 'mail', word: 'email', clue: 'Mail that arrives in seconds' },
  { a: 'breakfast', b: 'lunch', word: 'brunch', clue: 'A late-morning meal' },
  { a: 'hungry', b: 'angry', word: 'hangry', clue: 'Angry because you skipped lunch' },
  { a: 'mock', b: 'cocktail', word: 'mocktail', clue: 'A cocktail with no alcohol' },
  { a: 'drama', b: 'comedy', word: 'dramedy', clue: 'A show that is funny and sad' },
  { a: 'bro', b: 'romance', word: 'bromance', clue: 'A very close male friendship' },
  { a: 'phone', b: 'tablet', word: 'phablet', clue: 'Too big for a pocket, too small for a desk' },
  { a: 'web', b: 'seminar', word: 'webinar', clue: 'A class you attend from your sofa' },
  { a: 'net', b: 'etiquette', word: 'netiquette', clue: 'Good manners online' },
  { a: 'fan', b: 'magazine', word: 'fanzine', clue: 'A magazine made by fans' },
  { a: 'biographical', b: 'picture', word: 'biopic', clue: 'A life story on screen' },
  { a: 'screen', b: 'teenager', word: 'screenager', clue: 'A teen glued to a screen' },
  { a: 'jeans', b: 'leggings', word: 'jeggings', clue: 'Pants that stretch both ways' },
  { a: 'croissant', b: 'donut', word: 'cronut', clue: 'A pastry that broke the internet' },
  { a: 'gigantic', b: 'enormous', word: 'ginormous', clue: 'Really, really big' },
  { a: 'chill', b: 'relax', word: 'chillax', clue: 'Calm down, twice over' },
  { a: 'friend', b: 'enemy', word: 'frenemy', clue: "A friend you can't quite trust" },
  { a: 'guess', b: 'estimate', word: 'guesstimate', clue: 'A rough number, not a promise' },
  { a: 'stay', b: 'vacation', word: 'staycation', clue: 'A holiday that never leaves home' },
  { a: 'glamour', b: 'camping', word: 'glamping', clue: 'Camping with a comfy bed' },
  { a: 'net', b: 'citizen', word: 'netizen', clue: 'A citizen of the internet' },
  { a: 'emotion', b: 'icon', word: 'emoticon', clue: 'A smile made of punctuation' },
  { a: 'cyber', b: 'space', word: 'cyberspace', clue: 'Where the internet lives' },
  { a: 'malicious', b: 'software', word: 'malware', clue: 'Software with bad intentions' },
  { a: 'chocolate', b: 'alcoholic', word: 'chocoholic', clue: "Can't stop at one square" },
  { a: 'shop', b: 'alcoholic', word: 'shopaholic', clue: 'Buys first, thinks later' },
  { a: 'work', b: 'alcoholic', word: 'workaholic', clue: 'Never off the clock' },
  { a: 'camera', b: 'recorder', word: 'camcorder', clue: 'It films and records at once' },
  { a: 'simultaneous', b: 'broadcast', word: 'simulcast', clue: 'One show, every channel at once' },
  { a: 'sky', b: 'laboratory', word: 'skylab', clue: 'A lab that orbits Earth' },
  { a: 'labrador', b: 'poodle', word: 'labradoodle', clue: 'A dog that is two breeds at once' },
  { a: 'education', b: 'entertainment', word: 'edutainment', clue: 'Learning disguised as fun' },
  { a: 'documentary', b: 'drama', word: 'docudrama', clue: 'True story, acted out' },
  { a: 'mock', b: 'documentary', word: 'mockumentary', clue: 'A fake documentary, played straight' },
  { a: 'fantastic', b: 'fabulous', word: 'fantabulous', clue: 'Amazing, times two' },
  { a: 'affluence', b: 'influenza', word: 'affluenza', clue: 'Sick from having too much' },
  { a: 'information', b: 'commercial', word: 'infomercial', clue: 'A very long TV advert' },
  { a: 'advertisement', b: 'editorial', word: 'advertorial', clue: 'An ad dressed as an article' },
  { a: 'breath', b: 'analyzer', word: 'breathalyzer', clue: "It checks if you've been drinking" },
];
