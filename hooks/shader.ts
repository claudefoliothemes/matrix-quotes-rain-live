// PRIVATE: this theme quotes lines spoken in the film The Matrix, so it is never part of the
// public themes repo. It goes out only as an unofficial fan theme in its own repo, on the
// community list, under Paul's name. Nothing from the film itself is in it: only the lines, as text.
// Matrix Quotes Rain Live. The rain of Digital Rain V2 (code falling like real rain at four
// distances into dark water, each stream mirrored katakana, digits and letters with a white one
// in front), and in the margin left of the chat a quote: typed out a letter at a time behind a
// block cursor, the way a message comes up on an old green terminal, held long enough to read,
// then let go, so its letters turn back into code and fall away. The rain is calmed behind the
// words. The rain parts around a pointer like a curtain and lights up there, and a press sends a
// wave out over everything and lets the quote go, so the next one comes.
// A shader has no font, so each glyph is a 5 by 7 shape kept as numbers in a table: the rain's
// are drawn by hand in ./glyphs/rain-glyphs.mjs, and the letters and the quotes are written by
// ./glyphs/matrix-quotes.mjs from the still scene. The words are drawn small, a letter's pixel
// to a texel, in a panel the picture reads once.
import { abs, buffer, clamp, exp, first, floor, fract, max, min, mod, picture, pointers, range, shader, sin, size, smoothstep, sqrt, table, time, vec2, vec4 } from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// quote table: start
// How many letters fit a line, how many lines the longest quote has, and how many quotes.
const WIDTH = 18
const MOST = 8
const COUNT = 12
// Letters typed a second; how long a quote stays once typed, and more for each letter; how long
// its letters take to fall away; and how long the whole round of quotes takes.
const RATE = 16
const STAY = 4.2
const STAY_EACH = 0.045
const FALL = 2.3
const ROUND = 147.51
// The letters: the space, A to Z, then . , ?
const FONT = table([
  [0, 0, 0, 0], [0, 0, 0, 0],
  [14, 17, 17, 31], [17, 17, 17, 0],
  [30, 17, 17, 30], [17, 17, 30, 0],
  [14, 17, 16, 16], [16, 17, 14, 0],
  [30, 17, 17, 17], [17, 17, 30, 0],
  [31, 16, 16, 30], [16, 16, 31, 0],
  [31, 16, 16, 30], [16, 16, 16, 0],
  [14, 17, 16, 23], [17, 17, 14, 0],
  [17, 17, 17, 31], [17, 17, 17, 0],
  [14, 4, 4, 4], [4, 4, 14, 0],
  [7, 2, 2, 2], [2, 18, 12, 0],
  [17, 18, 20, 24], [20, 18, 17, 0],
  [16, 16, 16, 16], [16, 16, 31, 0],
  [17, 27, 21, 21], [17, 17, 17, 0],
  [17, 25, 21, 19], [17, 17, 17, 0],
  [14, 17, 17, 17], [17, 17, 14, 0],
  [30, 17, 17, 30], [16, 16, 16, 0],
  [14, 17, 17, 17], [21, 18, 13, 0],
  [30, 17, 17, 30], [20, 18, 17, 0],
  [15, 16, 16, 14], [1, 1, 30, 0],
  [31, 4, 4, 4], [4, 4, 4, 0],
  [17, 17, 17, 17], [17, 17, 14, 0],
  [17, 17, 17, 17], [17, 10, 4, 0],
  [17, 17, 17, 21], [21, 27, 17, 0],
  [17, 17, 10, 4], [10, 17, 17, 0],
  [17, 17, 10, 4], [4, 4, 4, 0],
  [31, 1, 2, 4], [8, 16, 31, 0],
  [0, 0, 0, 0], [0, 12, 12, 0],
  [0, 0, 0, 0], [12, 4, 8, 0],
  [14, 17, 1, 2], [4, 0, 4, 0],
])
// Every line of every quote, a letter a number, four to a row, each line filled out to 18.
const TEXT = table([
  [23, 1, 11, 5],
  [0, 21, 16, 28],
  [0, 14, 5, 15],
  [27, 27, 27, 0],
  [0, 0, 20, 8],
  [5, 0, 13, 1],
  [20, 18, 9, 24],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [8, 1, 19, 0],
  [25, 15, 21, 27],
  [27, 27, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 6, 15],
  [12, 12, 15, 23],
  [0, 20, 8, 5],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [23, 8, 9, 20],
  [5, 0, 18, 1],
  [2, 2, 9, 20],
  [27, 0, 0, 0],
  [0, 0, 11, 14],
  [15, 3, 11, 28],
  [0, 11, 14, 15],
  [3, 11, 28, 0],
  [14, 5, 15, 27],
  [21, 14, 6, 15],
  [18, 20, 21, 14],
  [1, 20, 5, 12],
  [25, 28, 0, 14],
  [15, 0, 15, 14],
  [5, 0, 3, 1],
  [14, 0, 2, 5],
  [0, 20, 15, 12],
  [4, 0, 0, 0],
  [23, 8, 1, 20],
  [0, 20, 8, 5],
  [0, 13, 1, 20],
  [18, 9, 24, 0],
  [0, 0, 9, 19],
  [27, 0, 25, 15],
  [21, 0, 8, 1],
  [22, 5, 0, 20],
  [15, 0, 0, 0],
  [19, 5, 5, 0],
  [9, 20, 0, 6],
  [15, 18, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 25, 15],
  [21, 18, 19, 5],
  [12, 6, 27, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [25, 15, 21, 0],
  [20, 1, 11, 5],
  [0, 20, 8, 5],
  [0, 2, 12, 21],
  [5, 0, 16, 9],
  [12, 12, 28, 0],
  [20, 8, 5, 0],
  [19, 20, 15, 18],
  [25, 0, 0, 0],
  [5, 14, 4, 19],
  [27, 0, 25, 15],
  [21, 0, 20, 1],
  [11, 5, 0, 20],
  [8, 5, 18, 5],
  [4, 0, 16, 9],
  [12, 12, 28, 0],
  [25, 15, 21, 0],
  [19, 20, 1, 25],
  [9, 14, 0, 23],
  [15, 14, 4, 5],
  [18, 12, 1, 14],
  [4, 28, 0, 1],
  [14, 4, 9, 0],
  [19, 8, 15, 23],
  [0, 25, 15, 21],
  [0, 8, 15, 23],
  [0, 0, 0, 0],
  [4, 5, 5, 16],
  [0, 20, 8, 5],
  [0, 18, 1, 2],
  [2, 9, 20, 0],
  [0, 0, 8, 15],
  [12, 5, 0, 7],
  [15, 5, 19, 27],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [23, 5, 12, 3],
  [15, 13, 5, 0],
  [20, 15, 0, 20],
  [8, 5, 0, 0],
  [0, 0, 18, 5],
  [1, 12, 0, 23],
  [15, 18, 12, 4],
  [27, 0, 0, 0],
  [0, 0, 0, 0],
  [23, 8, 1, 20],
  [0, 9, 19, 0],
  [18, 5, 1, 12],
  [29, 0, 0, 0],
  [0, 0, 8, 15],
  [23, 0, 4, 15],
  [0, 25, 15, 21],
  [0, 4, 5, 6],
  [9, 14, 5, 0],
  [18, 5, 1, 12],
  [29, 0, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 9, 0],
  [11, 14, 15, 23],
  [0, 11, 21, 14],
  [7, 0, 6, 21],
  [27, 0, 0, 0],
  [6, 18, 5, 5],
  [0, 25, 15, 21],
  [18, 0, 13, 9],
  [14, 4, 27, 0],
  [0, 0, 20, 8],
  [5, 18, 5, 0],
  [9, 19, 0, 14],
  [15, 0, 19, 16],
  [15, 15, 14, 27],
  [4, 15, 4, 7],
  [5, 0, 20, 8],
  [9, 19, 27, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
])
// A line: how many letters of its quote come before it, and how many it has.
const LINES = table([[0, 15, 0, 0], [0, 10, 0, 0], [10, 10, 0, 0], [0, 10, 0, 0], [10, 13, 0, 0], [0, 18, 0, 0], [0, 17, 0, 0], [17, 15, 0, 0], [32, 15, 0, 0], [47, 15, 0, 0], [62, 10, 0, 0], [72, 9, 0, 0], [0, 17, 0, 0], [17, 15, 0, 0], [32, 18, 0, 0], [50, 18, 0, 0], [68, 18, 0, 0], [86, 14, 0, 0], [100, 15, 0, 0], [115, 10, 0, 0], [0, 14, 0, 0], [14, 11, 0, 0], [0, 13, 0, 0], [13, 17, 0, 0], [30, 5, 0, 0], [0, 15, 0, 0], [0, 15, 0, 0], [0, 18, 0, 0], [0, 11, 0, 0]])
// A quote: its first line, how many lines, how many letters, and when in the round it starts.
const QUOTES = table([[0, 1, 15, 0], [1, 2, 20, 10.31], [3, 2, 23, 21.16], [5, 1, 18, 32.33], [6, 6, 81, 42.97], [12, 8, 125, 60.38], [20, 2, 25, 82.51], [22, 3, 35, 93.9], [25, 1, 15, 106.36], [26, 1, 15, 116.68], [27, 1, 18, 126.99], [28, 1, 11, 137.62]])
// quote table: end

// The panel the words are drawn in, in letter pixels: a margin all round, room for the longest
// quote (a line is 10 tall, a letter 6 wide), and room below for the letters to fall.
const EDGE = 6
const DROP = 64
const PANEL_W = WIDTH * 6 + EDGE * 2
const PANEL_H = EDGE * 2 + MOST * 10 + DROP
// Where the panel sits: centered in the margin left of the chat, its top this far up the window.
const PANEL_MID = 0.2475
const PANEL_TOP = 0.74
// A letter's pixel, in points, in a window 1000 high.
const DOT = 2.1
// Letting go: each letter waits up to SPREAD seconds, then falls and fades over FADE.
const SPREAD = 0.9
const FADE = 1.3

// glyph table: start
const GLYPHS = 73
const SHAPES = table([
  [31, 1, 5, 6], [4, 4, 8, 0],
  [1, 2, 4, 12], [20, 4, 4, 0],
  [4, 31, 17, 1], [2, 4, 8, 0],
  [0, 31, 4, 4], [4, 31, 0, 0],
  [2, 31, 2, 6], [10, 18, 2, 0],
  [8, 31, 9, 9], [9, 17, 18, 0],
  [4, 31, 4, 31], [4, 4, 4, 0],
  [15, 9, 17, 1], [2, 4, 8, 0],
  [8, 15, 18, 2], [2, 4, 8, 0],
  [0, 31, 1, 1], [1, 31, 0, 0],
  [10, 31, 10, 10], [2, 4, 8, 0],
  [0, 24, 1, 25], [1, 2, 28, 0],
  [0, 31, 1, 2], [4, 10, 17, 0],
  [8, 31, 9, 10], [8, 8, 7, 0],
  [0, 17, 9, 1], [2, 4, 8, 0],
  [15, 9, 21, 3], [2, 4, 8, 0],
  [2, 28, 4, 31], [4, 4, 8, 0],
  [0, 21, 21, 1], [2, 4, 8, 0],
  [14, 0, 31, 4], [4, 4, 8, 0],
  [8, 8, 8, 12], [10, 8, 8, 0],
  [4, 4, 31, 4], [4, 8, 16, 0],
  [0, 14, 0, 0], [0, 31, 0, 0],
  [0, 31, 1, 10], [4, 10, 16, 0],
  [4, 31, 2, 4], [14, 21, 4, 0],
  [1, 1, 1, 2], [2, 4, 24, 0],
  [0, 4, 10, 10], [17, 17, 17, 0],
  [16, 16, 30, 16], [16, 16, 15, 0],
  [0, 31, 1, 1], [2, 4, 24, 0],
  [0, 8, 20, 2], [1, 0, 0, 0],
  [4, 31, 4, 21], [21, 21, 4, 0],
  [0, 31, 1, 10], [4, 2, 0, 0],
  [14, 0, 14, 0], [14, 0, 1, 0],
  [4, 4, 8, 8], [18, 31, 1, 0],
  [0, 1, 10, 4], [10, 16, 0, 0],
  [14, 8, 31, 8], [8, 8, 7, 0],
  [8, 31, 9, 10], [4, 4, 4, 0],
  [0, 14, 2, 2], [2, 31, 0, 0],
  [0, 31, 1, 30], [1, 31, 0, 0],
  [14, 0, 31, 1], [1, 2, 12, 0],
  [17, 17, 17, 17], [1, 2, 12, 0],
  [4, 20, 20, 20], [21, 22, 20, 0],
  [16, 16, 16, 17], [18, 20, 24, 0],
  [0, 31, 17, 17], [17, 31, 0, 0],
  [31, 17, 17, 1], [2, 4, 8, 0],
  [31, 1, 31, 1], [2, 4, 8, 0],
  [0, 24, 1, 1], [2, 4, 24, 0],
  [14, 17, 19, 21], [25, 17, 14, 0],
  [4, 12, 4, 4], [4, 4, 14, 0],
  [14, 17, 1, 2], [4, 8, 31, 0],
  [31, 2, 4, 2], [1, 17, 14, 0],
  [2, 6, 10, 18], [31, 2, 2, 0],
  [31, 16, 30, 1], [1, 17, 14, 0],
  [6, 8, 16, 30], [17, 17, 14, 0],
  [31, 1, 2, 4], [8, 8, 8, 0],
  [14, 17, 17, 14], [17, 17, 14, 0],
  [14, 17, 17, 15], [1, 2, 12, 0],
  [31, 1, 2, 4], [8, 16, 31, 0],
  [31, 4, 4, 4], [4, 4, 4, 0],
  [31, 16, 16, 30], [16, 16, 31, 0],
  [17, 27, 21, 21], [17, 17, 17, 0],
  [17, 17, 17, 21], [21, 27, 17, 0],
  [14, 17, 16, 16], [16, 17, 14, 0],
  [7, 2, 2, 2], [2, 18, 12, 0],
  [17, 17, 10, 4], [10, 17, 17, 0],
  [0, 12, 12, 0], [12, 12, 0, 0],
  [0, 0, 31, 0], [31, 0, 0, 0],
  [0, 4, 4, 31], [4, 4, 0, 0],
  [0, 21, 14, 31], [14, 21, 0, 0],
  [0, 0, 0, 31], [0, 0, 0, 0],
  [2, 4, 8, 16], [8, 4, 2, 0],
  [8, 4, 2, 1], [2, 4, 8, 0],
  [4, 4, 4, 4], [4, 4, 4, 0],
  [10, 10, 10, 0], [0, 0, 0, 0],
])
// glyph table: end

// A well-mixed number from 0 to 1 for a pair of whole numbers, with no trigonometry.
const hash = (x: number, y: number) => {
  const a = fract(x * 0.1031)
  const b = fract(y * 0.1031)
  const d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33)
  return fract((a + b + 2 * d) * (a + d))
}

// 1 where a glyph has ink at one of its 5 by 7 pixels, 0 elsewhere and outside it. Glyphs are
// read mirrored, left to right, as the code in the film is. A column's place in a row's number
// is two to its power, so a column off either side finds no ink by itself, and a row past the
// foot lands on the table's spare 0, so only a row above the top has to be asked about.
const inkAt = (glyph: number, col: number, row: number) => {
  const part = SHAPES.at(glyph * 2 + (row > 3.5 ? 1 : 0))
  const r = row > 3.5 ? row - 4 : row
  const bits = r < 0.5 ? part.x : r < 1.5 ? part.y : r < 2.5 ? part.z : part.w
  return row > -0.5 && fract(floor(bits * exp(col * -0.6931472) + 0.01) * 0.5) > 0.25 ? 1 : 0
}

// 1 where a letter has ink at one of its 5 by 7 pixels, read the right way round.
const letterAt = (glyph: number, col: number, row: number) => {
  const part = FONT.at(glyph * 2 + (row > 3.5 ? 1 : 0))
  const r = row > 3.5 ? row - 4 : row
  const bits = r < 0.5 ? part.x : r < 1.5 ? part.y : r < 2.5 ? part.z : part.w
  const place = col < 0.5 ? 16 : col < 1.5 ? 8 : col < 2.5 ? 4 : col < 3.5 ? 2 : 1
  return row > -0.5 && row < 6.5 && col > -0.5 && col < 4.5 && fract(floor(bits / place) * 0.5) > 0.25 ? 1 : 0
}

// Which quote is up and how far along it is. x: how far presses have moved the round on. y: when
// the press last seen came down, or -1 with none down. z: the quote. w: seconds since it began.
// The quotes go round on the clock; a press lets the one that is up go at once, or, if it is
// already going or gone, brings the next.
const hold: Buffer = buffer({ size: [1, 1], float: 32, filter: 'nearest' }, (p): vec4 => {
  const was = hold.at(vec2(0, 0))
  let age = 9
  for (const finger of pointers) {
    age = finger.down > 0.5 && finger.age < age ? finger.age : age
  }
  const isDown = age < 8.5
  const stamp = time - age
  const isNew = isDown && !first && (was.y < -0.5 || abs(stamp - was.y) > 0.08)
  const at = mod(time + was.x, ROUND)
  let began = 0
  let letters = 0
  let next = ROUND
  for (const k of range(COUNT)) {
    const quote = QUOTES.at(k)
    began = at >= quote.w ? quote.w : began
    letters = at >= quote.w ? quote.z : letters
    next = quote.w > at && quote.w < next ? quote.w : next
  }
  const goes = began + letters / RATE + STAY + STAY_EACH * letters
  const moved = isNew ? mod(was.x + (at < goes ? goes : next) - at, ROUND) : was.x
  const now = mod(time + moved, ROUND)
  let which = 0
  let start = 0
  for (const k of range(COUNT)) {
    const quote = QUOTES.at(k)
    which = now >= quote.w ? k : which
    start = now >= quote.w ? quote.w : start
  }
  return vec4(moved + 0 * p.uv.x, isDown ? stamp : -1, which, now - start)
})

// The words, a letter's pixel to a texel. x: ink. y: ink times how bright (letters fade as they
// fall). z: ink of the letter just typed and of the cursor, which are white. w: how much the rain
// behind is calmed.
const panel = buffer({ size: [PANEL_W, PANEL_H], filter: 'linear' }, p => {
  const state = hold.at(vec2(0, 0))
  const quote = QUOTES.at(state.z)
  const since = state.w
  const across = floor(p.uv.x * PANEL_W) - EDGE
  const down = floor((1 - p.uv.y) * PANEL_H) - EDGE
  const col = floor(across / 6)
  const gx = across - col * 6
  const typed = floor(since * RATE)
  const goes = quote.z / RATE + STAY + STAY_EACH * quote.z
  const going = since - goes
  let ink = 0
  let lit = 0
  let white = 0
  for (const nth of range(MOST)) {
    const line = LINES.at(quote.x + nth)
    const isLine = nth < quote.y - 0.5
    // Each letter lets go in its own time, and turns to the rain's code as it falls.
    const fallen = max(going - SPREAD * hash(col + 17 * nth, state.z + 3), 0)
    const gy = down - nth * 10 - floor(0.5 * 62 * fallen * fallen)
    const order = line.x + col
    const index = (quote.x + nth) * WIDTH + col
    const four = TEXT.at(floor(index / 4))
    const lane = index - 4 * floor(index / 4)
    const code = lane < 0.5 ? four.x : lane < 1.5 ? four.y : lane < 2.5 ? four.z : four.w
    const isLetter = isLine && col > -0.5 && col < line.y - 0.5 && order < typed
    const shape = fallen > 0.12 ? inkAt(floor(hash(col * 7 + nth, floor(since * 11)) * GLYPHS), gx, gy) : letterAt(code, gx, gy)
    const on = isLetter ? shape : 0
    ink = max(ink, on)
    lit = max(lit, on * clamp(1 - fallen / FADE, 0, 1) * (fallen > 0.12 ? 0.75 : 1))
    white = max(white, on * (order > typed - 1.5 && since < quote.z / RATE + 0.12 ? 1 : 0))
    // The cursor: a block after the last letter typed, steady while typing, blinking after.
    const isHere = (typed >= line.x && typed < line.x + line.y) || (abs(nth - quote.y + 1) < 0.5 && typed >= quote.z)
    const at = min(typed, quote.z) - line.x
    const isBlock = isLine && isHere && abs(col - at) < 0.5 && gx < 5 && gy > -0.5 && gy < 6.5 && going < 0 && (since < quote.z / RATE || fract(since * 1.5) < 0.55)
    ink = max(ink, isBlock ? 1 : 0)
    lit = max(lit, isBlock ? 1 : 0)
    white = max(white, isBlock ? 1 : 0)
  }
  // The rain is calmed over the lines that are up, with a soft edge, while they are up.
  const side = clamp(min(across + EDGE, PANEL_W - 1 - across - EDGE) / EDGE, 0, 1)
  const top = clamp((down + EDGE) / EDGE, 0, 1)
  const foot = clamp((quote.y * 10 + 4 - down) / 8, 0, 1)
  const up = clamp(since * 2, 0, 1) * clamp(1 - going / 1.4, 0, 1)
  return vec4(ink, lit, white, side * top * foot * up)
})

// What the pointers do, on a coarse grid that is read smoothly: how far they push the rain aside
// here (x), how much they light it (y), and the wave a press sends out (z).
const touch = buffer({ scale: 0.1, float: 16, filter: 'linear' }, p => {
  const unit = size.y / 1000
  const x = p.uv.x * size.x
  const y = p.uv.y * size.y
  let push = 0
  let near = 0
  let wave = 0
  for (const finger of pointers) {
    const here = clamp(finger.age / 0.4, 0, 1) * (1 - clamp(finger.gone / 0.9, 0, 1))
    const dx = x - finger.at.x
    const dy = y - finger.at.y
    // Below the pointer the gap stays open a while, as under an umbrella.
    const long = dy < 0 ? 0.35 : 1
    const bell = here * exp(-(dx * dx + dy * dy * long) / (unit * unit * 16000))
    push = push + (dx > 0 ? 1 : -1) * bell * (1 - exp(-abs(dx) / (74 * unit)))
    near = max(near, here * exp(-(dx * dx + dy * dy) / (unit * unit * 52000)))
    const d = sqrt(dx * dx + dy * dy) / unit - finger.age * 620
    wave = max(wave, finger.down * exp(-finger.age * 1.3) * exp(-(d * d) / 2600))
  }
  return vec4(push, near, wave, 1)
})

// The four distances, far to near. cell: how tall a glyph's cell is, in thousandths of the window's
// height. thin: the share of columns with a stream. fog: how much light gets here. isRound and
// isSoft: how its glyphs are read. The far ones are too small to show smoothing and are read a pixel each, which
// costs a quarter as much; the nearest is so close it is out of focus.
type Sheet = { cell: number; thin: number; seed: number; pace: number; fog: number; rings: boolean; isRound: boolean; isSoft: boolean }
const SHEETS: Sheet[] = [
  { cell: 17, thin: 0.42, seed: 47, pace: 6.6, fog: 0.6, rings: true, isRound: false, isSoft: false },
  { cell: 28, thin: 0.3, seed: 37, pace: 5.8, fog: 0.95, rings: true, isRound: false, isSoft: false },
  { cell: 44, thin: 0.25, seed: 23, pace: 5.2, fog: 1.3, rings: true, isRound: true, isSoft: false },
  { cell: 80, thin: 0.12, seed: 11, pace: 4.6, fog: 0.5, rings: false, isRound: false, isSoft: true },
]
// A column is this wide, in cells.
const PITCH = 0.78
const HORIZON = 0.36
const groundOf = (cell: number) => size.y * (HORIZON - 0.345 * (cell / 80))
const swayOf = (cell: number) => ((sin(time * 0.11) * 26 + sin(time * 0.047 + 1) * 34) * size.y * cell) / 80000

// The stream in one column of a sheet: whether there is one, how long, and where its front sign is.
const streamAt = (sheet: Sheet, col: number) => {
  const cell = (sheet.cell * size.y) / 1000
  const pick = hash(col + 311, sheet.seed)
  const other = fract(pick * 91.7)
  const tail = 9 + 17 * other
  const speed = cell * sheet.pace * (0.75 + 0.6 * fract(pick * 37.3))
  const top = size.y - groundOf(sheet.cell)
  const span = top + (tail + 2) * cell
  const lap = (time * speed) / span + fract(pick * 53.9)
  // From just over the window down into the water.
  return { on: pick < sheet.thin ? 1 : 0, pick, other, tail, speed, lap, front: top - fract(lap) * span }
}

// Rings on the water where streams go in, seen almost from the side. They are soft, so they are
// worked out on a coarse grid, where looking at three columns a sheet costs little.
const pool = buffer({ scale: 0.3, filter: 'linear' }, p => {
  let light = 0
  const x = p.uv.x * size.x
  const y = p.uv.y * size.y
  for (const sheet of SHEETS) {
    if (!sheet.rings) continue
    const cell = (sheet.cell * size.y) / 1000
    const pitch = cell * PITCH
    const along = (x + swayOf(sheet.cell)) / pitch
    const foam = (y - groundOf(sheet.cell)) / (0.2 * cell)
    for (const k of [-1, 0, 1]) {
      const col = floor(along) + k
      const stream = streamAt(sheet, col)
      const since = -stream.front / stream.speed
      const dx = (along - col - 0.5) * PITCH
      const away = sqrt(dx * dx + foam * foam)
      const open = max(1 - since * 0.5, 0)
      const wide = since * 1.15
      const rings = max(1 - abs(away - wide) * 5, 0) + 0.6 * max(1 - abs(away - wide * 0.55) * 6, 0)
      const spot = max(1 - away * away * 5, 0) * max(1 - since * 2.4, 0)
      light = light + (since > 0 ? stream.on * sheet.fog * (open * rings * 0.8 + spot * 1.3) : 0)
    }
  }
  return vec4(light * 0.5, 0, 0, 1)
})

const rain = picture(p => {
  const unit = size.y / 1000
  const x = p.point.x
  const y = p.point.y
  const horizon = size.y * HORIZON

  const felt = touch.sample(vec2(x / size.x, y / size.y))
  const push = felt.x
  const near = felt.y
  const wave = felt.z

  // The words here, if any: read from the panel between its texels, so the letters' pixels come
  // out with soft corners.
  const dot = DOT * min(size.y / 1000, size.x / 1600)
  const note = panel.sample(vec2((x - PANEL_MID * size.x) / (PANEL_W * dot) + 0.5, 1 - (PANEL_TOP * size.y - y) / (PANEL_H * dot)))
  const calm = 1 - 0.86 * note.w

  // The light of the rain here, added up over the distances: its green streams, its violet ones,
  // and the white of the fronts.
  let green = 0
  let violet = 0
  let white = 0
  // One set of small waves for the whole water, which each distance's mirror is pulled sideways by.
  const swell = sin(y * 0.2 / unit - time * 2.6 + x * 0.013)
  for (const sheet of SHEETS) {
    const cell = sheet.cell * unit
    const pitch = cell * PITCH
    const ground = groundOf(sheet.cell)
    const isBelow = y < ground
    const deep = ground - y
    // Over the water: how high this point is. Under its line: the height it mirrors, which the
    // water's waves pull sideways more the further from the line it is.
    const high = isBelow ? deep * 1.12 : y - ground
    const ripple = isBelow ? swell * cell * 0.055 * min(deep / cell, 3) : 0
    const along = x + swayOf(sheet.cell) + ripple - push * 44 * unit + wave * 7 * unit
    const col = floor(along / pitch)
    const u = fract(along / pitch)

    const { on, pick, other, tail, lap, front } = streamAt(sheet, col)
    const turn = floor(lap)
    const a = (high - front) / cell
    const nth = floor(a)
    const v = 1 - fract(a)

    // Which glyph, and now and then another one.
    const change = floor(time * (0.35 + other) + pick * 40 + nth * 0.37)
    const roll = hash(col * 7 + nth * 3 + turn * 11, sheet.seed * 13 + change)
    const glyph = floor(roll * GLYPHS)
    const gx = u * 7.4 - 1.7
    const gy = v * 9.6 - 1.8
    let line = 0
    if (sheet.isSoft) {
      // Out of focus: read between two pixels across, which is enough to blur it.
      const c0 = floor(gx)
      const fx = gx - c0
      const row = floor(gy + 0.5)
      const cover = inkAt(glyph, c0, row) * (1 - fx) + inkAt(glyph, c0 + 1, row) * fx
      const fy = abs(gy - row) * 2
      line = cover * (1 - fy * fy * 0.75) * 0.7
    } else if (sheet.isRound) {
      // Read between the glyph's pixels, then sharpened, so the strokes come out round. In the
      // water they are left a little softer.
      const c0 = floor(gx)
      const r0 = floor(gy)
      const fx = gx - c0
      const fy = gy - r0
      const upper = inkAt(glyph, c0, r0) * (1 - fx) + inkAt(glyph, c0 + 1, r0) * fx
      const lower = inkAt(glyph, c0, r0 + 1) * (1 - fx) + inkAt(glyph, c0 + 1, r0 + 1) * fx
      const cover = upper * (1 - fy) + lower * fy
      line = clamp((cover - (isBelow ? 0.16 : 0.3)) / (isBelow ? 0.6 : 0.32), 0, 1)
    } else {
      line = inkAt(glyph, floor(gx + 0.5), floor(gy + 0.5))
    }
    // Each lit cell glows a little around its middle.
    const du = u - 0.5
    const dv = v - 0.5
    const rim = max(1 - (du * du + dv * dv) * 4.4, 0)
    const halo = rim * rim * 0.42

    const isIn = a > 0 && a < tail ? 1 : 0
    const fade = isIn * (1 - a / tail)
    const first = max(1 - a * 0.42, 0)
    const lead = isIn * first * first
    const body = fade * (0.35 + 0.65 * fract(roll * 31.7))
    // The mirror is dimmer, and goes out with depth.
    const steep = deep / cell
    const mirror = isBelow ? 0.8 / (1 + steep * steep * 0.06) : 1
    const lit = on * sheet.fog * mirror
    const glow = lit * (body * (1 + 1.6 * near + 2.2 * wave) + 0.02 * isIn) * (line + halo * 0.42)
    // One stream in nine is a soft violet.
    const isOdd = other > 0.89 ? 1 : 0
    violet = violet + glow * isOdd
    green = green + glow * (1 - isOdd)
    white = white + lit * lead * (1 + wave) * (line + halo * 0.3)
  }

  // Green near the water, sea green higher up.
  const lift = clamp(abs(y - horizon) / (size.y * 0.6), 0, 1)
  let r = ((0.1 - 0.02 * lift) * green * 1.5 + 0.56 * violet * 1.5 + white * 1.2) * calm
  let g = ((1 - 0.2 * lift) * green * 1.5 + 0.42 * violet * 1.5 + white * 1.35) * calm
  let b = ((0.5 + 0.38 * lift) * green * 1.5 + violet * 1.5 + white * 1.3) * calm

  // The air and the water: light coming up from behind the horizon, off to the right, and lying in
  // a broken path on the water below it.
  const up = (y - horizon) / size.y
  const side = (x / size.x - 0.76) * 1.7
  const spread = up > 0 ? side * side + up * up * 5.5 : side * side * (1 + 10 * max(0.3 + up, 0)) + up * up * 2.2
  const dawn = 1 / (1 + spread * 11)
  const glare = dawn * dawn
  const edge = 1 / (1 + up * up * 60000)
  const waves = up < 0 ? 0.62 + 0.38 * sin(720 * up / (0.16 - up) + sin(x * 0.012 + time * 0.8) * 1.6 + time * 1.4) : 1
  const rings = up < 0 ? pool.sample(vec2(x / size.x, y / size.y)).x * 2 : 0
  const haze = (0.1 * dawn + 0.2 * glare) * waves * (1 - 0.5 * note.w)
  r = r + 0.01 + 0.1 * haze + 0.1 * edge * dawn + 0.01 * near + 0.3 * rings
  g = g + 0.018 + 0.86 * haze + 0.6 * edge * dawn + 1.05 * rings + 0.035 * near + 0.05 * wave
  b = b + 0.03 + 0.92 * haze + 0.6 * edge * dawn + 1 * rings + 0.04 * near + 0.05 * wave

  // The words: terminal green with a little glow, white where the newest letter and the cursor are.
  const inked = smoothstep(0.3, 0.62, note.x)
  const bright = inked * note.y / max(note.x, 0.3)
  const fresh = inked * note.z / max(note.x, 0.3)
  const bloom = note.y * 0.22
  r = r + bright * 0.34 + fresh * 1.1 + bloom * 0.1
  g = g + bright * 1.5 + fresh * 0.6 + bloom
  b = b + bright * 0.62 + fresh * 0.9 + bloom * 0.4

  // Bright light rolls off instead of clipping, and the corners fall away.
  const ex = x / size.x - 0.5
  const ey = y / size.y - 0.5
  const frame = 1 - 0.55 * (ex * ex + ey * ey)
  return vec4((1 - exp(-r * 1.35)) * frame, (1 - exp(-g * 1.35)) * frame, (1 - exp(-b * 1.35)) * frame, 1)
})

export default shader({ fps: 30, passes: [touch, pool, hold, panel, rain] })
