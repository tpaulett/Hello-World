// node test.js [shard/of] [damage]   Grow letters, damage the pictures, read them back.
const { encode, seedCrystal, growRing, paint, read, RING } = require('./letter.js');
const { clean } = require('./codec.js');
const SIZE = 1600, [shard, of] = (process.argv[2] || '0/1').split('/').map(Number);
const LINES = ['merry christmas', 'dear santa, i can explain', 'we were on a break!', 'the owls are not what they seem',
  'xkcd 927 & qwerty!', 'i ate the last mince pie and i regret nothing', 'she sells sea shells', 'see you at 10:45, platform 9'];
let seed = 7 + shard; const rnd = () => (seed = Math.imul(seed, 1664525) + 1013904223 | 0, (seed >>> 0) / 2 ** 32);

function picture(text, salt) {
  const { symbols, fits } = encode(clean(text), salt); if (!fits) throw Error('too long: ' + text);
  const x = seedCrystal(); for (const s of symbols) growRing(x, s);
  const data = new Uint8ClampedArray(4 * SIZE * SIZE); paint(x, symbols.length * RING, SIZE, data);
  return { data, width: SIZE, height: SIZE };
}
// Leave `arms` adjacent arms and the very heart, as the page's button does.
function keep({ data }, arms) {
  const c = SIZE / 2, first = Math.floor(rnd() * 6);
  for (let y = 0, o = 1; y < SIZE; y++) for (let x = 0; x < SIZE; x++, o += 4) {
    const a = Math.round(Math.atan2(y - c, x - c) / (Math.PI / 3) + 6) % 6;
    if ((a - first + 6) % 6 >= arms && Math.hypot(x - c, y - c) > SIZE * 0.045) data[o] = 20;
  }
}
function blizzard({ data }) { for (let o = 1; o < data.length; o += 4) data[o] += 45 * (rnd() + rnd() + rnd() + rnd() - 2) / 0.577; }
const DAMAGE = {
  whole: () => {},
  'one arm left': img => { keep(img, 1); },
  'three arms, blizzard': img => { keep(img, 3); blizzard(img); },
  'one arm, blizzard': img => { keep(img, 1); blizzard(img); },          // the hard one: reported, not required
  'not a letter': ({ data }) => { for (let o = 1; o < data.length; o += 4) if (data[o] > 20) data[o] = 90 + 120 * rnd(); },
};
module.exports = { picture, DAMAGE, LINES };
if (require.main === module) {
let bad = 0, n = 0;
LINES.forEach((line, i) => { for (const [kind, hurt] of Object.entries(DAMAGE)) {
  if (process.argv[3] && process.argv[3] !== kind) continue;
  if (n++ % of !== shard || (kind === 'not a letter' && i > 3)) continue;
  const img = picture(line, i), t = Date.now(); hurt(img);
  const it = read(img); let r; while (!(r = it.next()).done);
  const good = kind === 'not a letter' ? !r.value.ok : r.value.ok && r.value.text === line;
  if (!good && kind !== 'one arm, blizzard') bad++;
  console.log(good ? 'ok  ' : 'FAIL', kind.padEnd(20), line, `(${((Date.now() - t) / 1000).toFixed(1)}s)`, good ? '' : JSON.stringify([r.value.text, r.value.rings, r.value.n]));
} });
process.exitCode = bad ? 1 : 0;
}
