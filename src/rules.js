// Every number you'd want to tweak lives here.
export const TRAPS = {
  marbles: { name: 'Marbles', dmg: 24, r: 0.8, stun: 2.4, fall: true, level: 1, sound: 'slip', tip: 'Down they go. Simple, reliable, all over the floor.' },
  paint: { name: 'Paint tin', dmg: 38, r: 0.75, stun: 3, fall: true, doorway: true, level: 1, sound: 'bonk', tip: 'Hangs in a doorway. Swings at head height.' },
  glue: { name: 'Glue mat', dmg: 12, r: 0.7, stun: 4.6, level: 1, sound: 'splat', tip: 'Holds them still, so everything else hurts more.' },
  string: { name: 'Trip string', dmg: 20, r: 0.6, stun: 1.9, fall: true, doorway: true, level: 2, sound: 'twang', tip: 'Goes across a doorway. Face, meet floor.' },
  ice: { name: 'Ice patch', dmg: 16, r: 0.9, stun: 2, fall: true, slide: 6, uses: 2, level: 3, sound: 'slip', tip: 'Works twice. Slides them into your other traps.' },
  nails: { name: 'Nail board', dmg: 42, r: 0.7, stun: 2.2, level: 4, sound: 'crunch', gore: 10, dark: true, tip: 'The one from grandad\'s shed. Grandad has questions.' },
  bear: { name: 'Bear trap', dmg: 58, r: 0.6, stun: 5, level: 6, sound: 'crunch', gore: 18, dark: true, tip: 'Holds and hurts. No bears were involved.' },
  zapper: { name: 'Toaster puddle', dmg: 64, r: 0.85, stun: 3, level: 8, sound: 'zap', gore: 3, dark: true, tip: 'You can see their skeleton. Toast is ready.' },
  saw: { name: 'Swinging saw', dmg: 85, r: 0.75, stun: 3.4, fall: true, doorway: true, level: 10, sound: 'crunch', gore: 34, dark: true, tip: 'Hangs in a doorway. Do not tell mum.' },
  rake: { name: 'Rake', dmg: 34, r: 0.6, stun: 2.2, feat: 'butterfingers', sound: 'bonk', gore: 3, tip: 'Step on the end, get the handle. A classic.' },
  banana: { name: 'Banana skin', dmg: 22, r: 0.55, stun: 1.8, fall: true, slide: 9, feat: 'spotless', sound: 'slip', tip: 'Sends them flying across the room.' },
  confetti: { name: 'Party cannon', dmg: 30, r: 1.4, stun: 2, fall: true, slide: 7, feat: 'ghost', sound: 'crash', tip: 'Wide blast. Knocks both of them back.' },
  chilli: { name: 'Chilli doughnut', dmg: 26, r: 0.7, stun: 0.6, hot: 7, feat: 'combo', sound: 'splat', tip: 'They will run outside screaming. Good.' },
};
export const TRAP_IDS = Object.keys(TRAPS);
export const FEATS = {
  butterfingers: { name: 'Butterfingers', text: 'Make burglars drop their loot 3 times in one night', trap: 'rake' },
  spotless: { name: 'Not one thing', text: 'Win a night with nothing stolen', trap: 'banana' },
  ghost: { name: 'Never saw you', text: 'Win a night without being grabbed', trap: 'confetti' },
  combo: { name: 'Kick them when they\'re down', text: 'Hit an already stunned burglar 3 times in one night', trap: 'chilli' },
};
export const SKILLS = {
  feet: { name: 'Quick feet', text: 'Run 4% faster', max: 4 },
  arm: { name: 'Good arm', text: 'Throw shoes sooner, and harder', max: 4 },
  heart: { name: 'Tough kid', text: 'One more heart', max: 2 },
  nasty: { name: 'Nasty streak', text: 'Traps do 8% more damage', max: 6 },
  pockets: { name: 'Deep pockets', text: 'Start each night with 1 more trap', max: 4 },
};
export const COMBO = 1.5, LOOT_LIMIT = 3;
export const SHOE = { dmg: 8, stun: 1, cooldown: 5, speed: 13, range: 9 };
export const TOPPLE = { dmg: 45, stun: 3.5 }, RADIO = { lure: 7, cooldown: 25 };
export const KID = { speed: 4.3, r: 0.32, hearts: 3, reach: 1.4 };
export const XP = { hit: 10, combo: 15, ko: 40, kept: 12, win: 60, ghost: 30, spotless: 30, duck: 50 };
export const xpFor = (level) => 130 + level * 60; // to get from `level` to the next
export const NIGHTS = ['First night', 'Second night', 'Third night', 'Midnight'];
const PAIRS = [['front', 'back'], ['side', 'front'], ['back', 'side'], ['front', 'side']];
export function nightRules(house, night) {
  const n = house * 2.5 + night, dark = night === 3;
  return { dark, prep: dark ? 45 : 60 - night * 5, hp: Math.round((130 + n * 30) * (dark ? 1.2 : 1)), walk: 2.05 + n * 0.07, run: Math.min(4.1, 3.4 + n * 0.055), pick: Math.max(2.2, 4.2 - n * 0.18), junk: 12 + Math.min(7, Math.round(n * 0.7)), refill: 11, doors: PAIRS[night] };
}
export const NAMES = { spindle: 'Spindle', crumb: 'Crumb' };
export const LINES = {
  arrive: ['Lights are on. Nobody\'s home.', 'In and out. Five minutes.', 'I brought the big sack.', 'It\'s just a kid.'],
  seek: ['Ooh, nice curtains.', 'Do you smell toast?', 'Check for a safe.', 'My mum has that lamp.', 'I need a wee.', 'Who has THIS many marbles?'],
  bag: ['Come to papa.', 'That\'s going on eBay.', 'Yoink.', 'Finders keepers.'],
  chase: ['OI! KID!', 'Get back here!', 'There you are!', 'I just want to talk!'],
  hit: ['My BACK!', 'Not the face!', 'I can see my nan!', 'WHY is it always me?', 'I had plans tomorrow!', 'That\'s my good knee!'],
  gore: ['Is that MINE?', 'I needed that leg!', 'That\'s a lot of red.', 'I can see inside me!', 'Tell my wife I\'m late.'],
  hot: ['HOT HOT HOT HOT!', 'MY TONGUE!'],
  lost: ['Where\'d they go?', 'Little weasel.', 'Kid\'s a ninja.'],
  lure: ['Tune!', 'Who left this on?', 'Oh, I LOVE this one.'],
  ko: ['Tell the lads... no.', 'I\'m getting a real job.', 'Five more minutes, mum.'],
};
export const LOOKS = {
  skin: { label: 'Skin', opts: ['#f6cfae', '#e8b48a', '#d99a6c', '#b87748', '#8a5433', '#5c3724'] },
  hairCol: { label: 'Hair colour', opts: ['#33201a', '#7a4524', '#d9a441', '#c8502a', '#9aa0a8', '#3f8fd0', '#e34f9a'] },
  top: { label: 'Jumper', opts: ['#f0ad2b', '#d9402f', '#2f8f86', '#4e6fd0', '#8a4fb0', '#33303d', '#f3efe4'] },
  legs: { label: 'Trousers', opts: ['#3f8a56', '#4e6fb0', '#b5485a', '#33303d', '#d9a36a', '#8a4fb0'] },
  hair: { label: 'Hair', opts: [['curly', 'Curly'], ['spiky', 'Spiky'], ['bunches', 'Bunches'], ['long', 'Long'], ['short', 'Short']] },
  hat: { label: 'Hat', opts: [['none', 'None'], ['beanie', 'Beanie'], ['party', 'Party', 3], ['pan', 'Saucepan', 5], ['crown', 'Crown', 9], ['duck', 'Duck', 'ducks']] },
  extra: { label: 'Extra', opts: [['none', 'None'], ['glasses', 'Glasses'], ['scarf', 'Scarf', 2], ['cape', 'Cape', 4]] },
};
