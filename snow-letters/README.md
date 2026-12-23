# Letters from the sky

Type a line. A physically simulated snow crystal grows with your words as its
weather. Break it, then have the page read the words back from the picture.

Open `index.html` in a browser. No build, no dependencies.

| File | What it does |
| --- | --- |
| `crystal.js` | Snow crystal growth (Gravner & Griffeath 2008) on a 1/12 wedge of a hexagonal lattice |
| `codec.js` | Text to base-4 symbols: small context model, arithmetic coder, checksum, scrambler |
| `letter.js` | Symbols to weather to crystal to picture, and the reader |
| `test.js` | Grows letters, damages the pictures, reads them back |

## How it works

- Each symbol picks one of four attachment thresholds, held while the arm tips
  grow four cells. Growth is the clock, so nothing else marks the time.
- The reader sees only pixels. It regrows the crystal from one cell, trying all
  four weathers for each ring and keeping up to eight candidate histories (beam search).
- All twelve half-arms carry the whole message. The reader first estimates how
  much of each survives at each distance, then trusts it accordingly.
- A 12-bit checksum separates a reading from a guess.

## Results of `node test.js` (8 messages, 1600 px pictures)

| Damage | Read correctly |
| --- | --- |
| None | 8 of 8 |
| Five of six arms gone | 8 of 8 |
| Three arms gone, heavy noise | 8 of 8 |
| Five arms gone, heavy noise | 6 of 8 (two stopped at a 2 minute limit) |
| Scrambled brightness, should be refused | 4 of 4 refused |

The whole suite takes several minutes. Split it with `node test.js 0/4`,
`1/4`, and so on, and name one kind of damage as a second argument.

## Limits

- About 45 letters of plain English; fewer for odd spellings and numbers.
- The centre must survive. The reader grows outward from it.
- Rotated pictures are not handled. Cropped, shrunken and JPEG ones are, moderately.
- It hides nothing from anyone who has this page. It is a curiosity, not a cipher.
