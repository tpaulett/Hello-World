// Text <-> base-4 symbols. A small context-mixing model, primed on a scrap of
// winter prose, drives an exact (BigInt) arithmetic coder, so ordinary English
// costs about 2-3 bits a letter. A checksum tells a reading from a guess.

const ALPHABET = "\n abcdefghijklmnopqrstuvwxyz.,!?'-&:0123456789";   // \n ends the letter
const PRIMER = `merry christmas
happy new year
merry christmas and a happy new year
happy holidays to you and all of your family
i love you
i miss you so much
wish you were here
thank you for everything
will you marry me?
meet me at the station at 8
let it snow, let it snow, let it snow
snow is falling all around us
see you soon, my friend
the snow was falling softly on the old town, and the light in the window was warm.
have yourself a merry little christmas
peace on earth and good will to all
with love from mum and dad
to my dear sister, i hope this finds you well
don't forget to bring the milk
it's cold outside, come home
we can't wait to see you
best wishes for the new year
the quick brown fox jumps over the lazy dog
all is calm, all is bright
i'm thinking of you today and always
snow crystals are letters sent from heaven
no two are ever the same
there is a secret hidden in the ice
happy birthday, grandma!
good morning! how are you?
what would you like to do this weekend?
she said that they have been waiting for the train since noon
that's the one thing i never told you
be good, stay warm and keep in touch
this is not the end, it is only the beginning of the winter
where did the time go?
hello world!
it was so good to see you last week
let me know when you get home safe
can you pick up some bread on the way back?
i hope you have a wonderful day
the best is yet to come
to the moon and back
remember when we used to walk by the river at night
i will always be there for you
sorry i was late, the bus did not come
do you want to get coffee tomorrow?
what are you doing tonight?
there is nothing i would rather do than be with you
the children were playing in the garden until it got dark
look under the tree
the key is under the mat by the back door
we should go to the mountains this summer
of all the people in the world, i am glad i found you
this one is for you
not all those who wander are lost
every winter has its spring
if you can read this, you are very clever
please write back when you can
i think about it every single day
he said he would call after dinner but he never did
our house is a very very fine house with two cats in the yard
they could not have known what was about to happen
the stars are out and the fire is lit
wrap up warm, there will be ice on the road
from the bottom of my heart
you make me laugh more than anyone else
time flies when you're having fun
it's a small world after all
congratulations on the new baby!
get well soon
thanks for all your help with the move
dinner is at seven, bring some wine
which way did they go?
just because it is broken does not mean it can't be beautiful
i can't believe it has been ten years
keep going, you are nearly there
nothing is as quiet as a field of fresh snow
some things are better said slowly
take care of yourself and each other
`;
const ORDER = 4, TOTAL = 1 << 16;

const TABLES = (() => {
  const t = new Map(), text = '\n' + PRIMER;
  for (let i = 1; i < text.length; i++) {
    const s = ALPHABET.indexOf(text[i]);
    if (s < 0) throw Error('primer: ' + text[i]);
    for (let o = 0; o <= ORDER && o <= i; o++) {
      const ctx = text.slice(i - o, i);
      if (o > 1 && ctx.slice(1).includes('\n')) continue;
      let c = t.get(ctx); if (!c) t.set(ctx, c = new Map());
      c.set(s, (c.get(s) || 0) + 1);
    }
  }
  return t;
})();

// Integer frequencies (summing to TOTAL) of the next symbol. Witten-Bell style:
// each longer context takes over in proportion to how much it has seen.
function predict(before) {
  const A = ALPHABET.length, text = '\n' + before;
  let p = new Array(A).fill(1 / A);
  for (let o = 0; o <= ORDER && o <= text.length; o++) {
    const c = TABLES.get(text.slice(text.length - o));
    if (!c) break;
    let n = 0; for (const v of c.values()) n += v;
    const k = n + c.size * 1.2;
    p = p.map((x, s) => ((c.get(s) || 0) + x * c.size * 1.2) / k);
  }
  const f = p.map(x => 1 + Math.floor(x * (TOTAL - A)));
  f[1] += TOTAL - f.reduce((a, b) => a + b, 0);
  return f;
}

function clean(text) {
  return text.toLowerCase().normalize('NFKD').replace(/[\u2018\u2019]/g, "'").replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ').split('').filter(c => c !== '\n' && ALPHABET.includes(c)).join('').trim();
}

const BITS = 16n;
function* spans(f) { let lo = 0; for (let s = 0; s < f.length; s++) { yield [s, lo, f[s]]; lo += f[s]; } }

// Shortest base-4 string such that anything appended to it still decodes the same.
function compress(text) {
  let lo = 0n, w = 1n, bits = 0n;             // interval [lo, lo+w) / 2^bits
  for (let i = 0; i <= text.length; i++) {
    const want = i < text.length ? ALPHABET.indexOf(text[i]) : 0;
    for (const [s, a, n] of spans(predict(text.slice(0, i)))) if (s === want) {
      lo = (lo << BITS) + w * BigInt(a); w *= BigInt(n); bits += BITS;
    }
  }
  for (let n = 1; ; n++) {
    const cut = 4n ** BigInt(n), den = 1n << bits;
    const x = (lo * cut + den - 1n) / den;
    if ((x + 1n) * den <= (lo + w) * cut) return [...x.toString(4).padStart(n, '0')].map(Number);
  }
}

// Every letter the symbols so far pin down, and whether the end was reached.
function expand(symbols) {
  let x = 0n; for (const s of symbols) x = x * 4n + BigInt(s);
  const cut = 4n ** BigInt(symbols.length);
  let lo = 0n, w = 1n, bits = 0n, text = '';
  while (text.length < 200) {
    let hit = -1;
    for (const [s, a, n] of spans(predict(text))) {
      const l = (lo << BITS) + w * BigInt(a), v = w * BigInt(n), den = 1n << (bits + BITS);
      if (l * cut <= x * den && (x + 1n) * den <= (l + v) * cut) { lo = l; w = v; hit = s; break; }
    }
    if (hit < 0) return { text, done: false };
    bits += BITS;
    if (hit === 0) return { text, done: true };
    text += ALPHABET[hit];
  }
  return { text, done: false };
}

// Header: 2 symbols of salt ("which flake"), 6 of checksum. The checksum also
// seeds a scrambler, so one changed letter changes the whole crystal.
const HEAD = 8;
function checksum(text, salt) {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12;
  return h & 0xfff;
}
function scrambler(seed) {
  let x = seed + 1;
  return () => { x = (x + 0x6d2b79f5) | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return (t ^ t >>> 14) & 3; };
}
function toSymbols(text, salt, atLeast) {
  const crc = checksum(text, salt), body = compress(text), next = scrambler(crc << 4 | salt);
  const head = [salt >> 2, salt & 3];
  for (let k = 10; k >= 0; k -= 2) head.push(crc >> k & 3);
  const out = [...head, ...body.map(s => s ^ next())];
  const length = out.length;
  while (out.length < atLeast) out.push(next());
  return { symbols: out, length };
}
function fromSymbols(sym) {
  if (sym.length <= HEAD) return { text: '', done: false, ok: false };
  const salt = sym[0] << 2 | sym[1];
  let crc = 0; for (let k = 2; k < HEAD; k++) crc = crc << 2 | sym[k];
  const next = scrambler(crc << 4 | salt);
  const r = expand(sym.slice(HEAD).map(s => s ^ next()));
  return { ...r, salt, ok: r.done && checksum(r.text, salt) === crc };
}
if (typeof module !== 'undefined') module.exports = { clean, compress, expand, toSymbols, fromSymbols, HEAD, ALPHABET };
