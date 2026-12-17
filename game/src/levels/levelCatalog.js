// The 48 plays and 8 acts that name the 384 levels of the Grand Orpheum season.
export const ACTS = [
  { index: 1, roman: 'I', name: 'House Lights' },
  { index: 2, roman: 'II', name: 'First Call' },
  { index: 3, roman: 'III', name: 'Prompt Corner' },
  { index: 4, roman: 'IV', name: 'Spotlight Sweep' },
  { index: 5, roman: 'V', name: 'Quick Change' },
  { index: 6, roman: 'VI', name: 'Fly Floor' },
  { index: 7, roman: 'VII', name: 'Final Curtain' },
  { index: 8, roman: 'VIII', name: 'The Third Bell' },
];

export const PLAYS = [
  'The Brass Understudy',
  'The Gilded Fly',
  'A Curtain of Teeth',
  'The Velvet Alibi',
  'Five Acts, One Thief',
  'The Silent Prompt',
  'The Paper Moon',
  'The Clockwork Chorus',
  "The Understudy's Oath",
  'A Mask for Midnight',
  'The Lantern Rebellion',
  'The Sorrowful Soprano',
  'The Backstage Ballad',
  'The Crimson Cue',
  'The Hollow Harlequin',
  'The Midnight Matinee',
  'The Stolen Soliloquy',
  'The Velvet Verdict',
  'The Ghost Light Gambit',
  'The Rope and the Rose',
  'The Final Bow',
  'The Painted Tempest',
  "The Duke's Double",
  'The Whispering Wings',
  'The Gilded Cage',
  'The Tragic Trombone',
  'The Opera of Owls',
  'The Scarlet Script',
  "The Fool's Errand",
  'The Iron Intermission',
  'The Moonlit Monologue',
  'The Crown of Cinders',
  'The Last Encore',
  'The Phantom Prompt',
  'The Velvet Trap',
  'The Candlelit Conspiracy',
  'The Broken Bravo',
  'The Masquerade Murmur',
  'The Starlight Stand-In',
  "The Thief's Threnody",
  'The Empty Orchestra',
  'The Gilded Guillotine',
  'The Secret Serenade',
  'The Curtain Call Caper',
  'The Midnight Ovation',
  'The Crown in the Rafters',
  'The Silent Applause',
  'The Third Bell',
];

export function playTitle(playIndex) {
  return PLAYS[(playIndex - 1) % PLAYS.length];
}

export function actInfo(actIndex) {
  return ACTS[(actIndex - 1) % ACTS.length];
}

export function levelNumber(playIndex, actIndex) {
  return (playIndex - 1) * 8 + actIndex;
}

export function decodeLevelNumber(n) {
  return { playIndex: Math.floor((n - 1) / 8) + 1, actIndex: ((n - 1) % 8) + 1 };
}

export function levelTitle(n) {
  const { playIndex, actIndex } = decodeLevelNumber(n);
  const act = actInfo(actIndex);
  return `${playTitle(playIndex)} · ${act.roman} ${act.name}`;
}
