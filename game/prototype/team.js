// THE STUDIO: the team that talks shop, and what each of them is good at.
//
// Four ways to steer a conversation, each leaning on one skill:
//   flatter  "Suck up"          charm      safe, small gain, they like you more
//   needle   "Go underhanded"   cunning    big swing either way, they like you less
//   dazzle   "Get clever"       learning   art history and big words; critics love it, tourists don't
//   level    "Be sincere"       presence   say what it is; hard to fake, hard to resist
// Skills run from 1 to 5. The studio's activities raise them over the season (study art history: learning;
// a workshop: charm; gossip at the bar: cunning; meditate, make art, a public-speaking class: presence).
// Each pavilion takes some ways better than others (talks/<id>.json "likes") and warms to some of us more
// than others ("favours").
export const MOVES = ['flatter', 'needle', 'dazzle', 'level'];
export const SKILL = { flatter: 'charm', needle: 'cunning', dazzle: 'learning', level: 'presence' };

export const TEAM = {
  zadik:   { charm: 2, cunning: 1, learning: 3, presence: 5 },
  aram:    { charm: 2, cunning: 5, learning: 3, presence: 1 },
  julda:   { charm: 5, cunning: 4, learning: 2, presence: 3 },
  bibiana: { charm: 3, cunning: 2, learning: 4, presence: 2 },
};
export const NAMES = { zadik: 'Zadik', aram: 'Aram', julda: 'Julda', bibiana: 'Bibiana' };
// Who can go and talk shop for now (Julda and Bibiana come later, with their faces).
export const ROSTER = ['zadik', 'aram'];
// What each of them brings besides the four skills (talk.js reads these):
//   zadik  known: the crowd knows his face, so a talk starts even (everyone else starts one down on their doorstep).
//          calm: never loses his temper.
//   aram   witty: cunning 5, but quiet (presence 1).
//          films: the camera is always rolling; every line that lands is a clip he posts (followers, rivals.js).
//          temper: two flops in a row and he snaps: the next line comes out as a jab at their curator, whatever
//          was picked, at worse odds. A line that lands cools him down.
//          curators: they don't warm to him; a jab sends any curator in the crowd over to them.
export const TRAITS = {
  zadik: { known: true, calm: true },
  aram:  { films: true, temper: 2, curators: true },
};
// Their chatter in a talk: which nonsense voice (audio/chat-<v><k>.mp3) and how high.
export const VOICE = { zadik: [1, 0.82], aram: [0, 1], julda: [2, 1.06], bibiana: [4, 1.02] };

export const newTeam = () => JSON.parse(JSON.stringify(TEAM));

// What a move does, when it lands and when it falls flat: the crowd (−6 … 6, ours positive) and their regard.
export const EFFECT = {
  flatter: { hit: { crowd: 1, regard: 2 },  miss: { crowd: -1, regard: 0 } },
  needle:  { hit: { crowd: 3, regard: -2 }, miss: { crowd: -2, regard: -1 } },
  dazzle:  { hit: { crowd: 2, regard: 0 },  miss: { crowd: -1, regard: 0 } },
  level:   { hit: { crowd: 2, regard: 1 },  miss: { crowd: -1, regard: 1 } },
};
// Who in the crowd each move plays to: they come over first.
export const PLAYS = { flatter: ['influencer', 'tourist'], needle: ['tourist', 'influencer'], dazzle: ['critic', 'curator', 'student'], level: ['student', 'collector', 'curator'] };

// The odds that a move lands (0.08–0.92): the speaker's skill, the pavilion's taste, who they warm to, and the
// moment (the same trick twice is weaker; a needle works on someone already rattled, flattery on someone smug).
export function odds(move, { skills, likes = {}, favour = 0, crowd = 0, last = null }) {
  let p = 0.3 + 0.09 * (skills[SKILL[move]] || 1) + 0.12 * (likes[move] || 0) + 0.08 * favour;
  if (move === last) p -= 0.15;
  if (move === 'needle' && crowd >= 2) p += 0.1;
  if (move === 'flatter' && crowd <= -2) p += 0.1;
  return Math.max(0.08, Math.min(0.92, p));
}
export const oddsWord = p => p >= 0.66 ? 'good' : p >= 0.45 ? 'even' : 'long';

// How it ended: the room (the crowd: it's their doorstep, so we need 3; they need −2) and their regard.
export function verdict(crowd, regard) {
  const room = crowd >= 3 ? 'won' : crowd <= -2 ? 'lost' : 'even', warm = regard >= 3 ? 'warm' : regard <= -3 ? 'cold' : 'even';
  const kind = room === 'won' ? (warm === 'warm' ? 'both' : 'room') : warm === 'warm' ? 'friends' : warm === 'cold' ? 'cold' : room === 'lost' ? 'lost' : 'draw';
  return { kind, room, regard: warm, r: regard, intro: regard >= 3 };
}
