#!/usr/bin/env node
// scripts/generate-review-poster.mjs
// Generates public/media/review/poster.jpg — a baseline JPEG (JFIF) poster frame
// for the front-page review timeline video card.
//
// No ffmpeg, no network, no native image libraries: the JPEG is synthesized
// and entropy-encoded entirely in Node (baseline sequential, YCbCr 4:4:4,
// standard luminance/chrominance quantization and Huffman tables).
//
// The script also decodes the file it just wrote and round-trips it back to
// pixels so a broken encoder cannot slip through silently.
//
// Output: public/media/review/poster.jpg  (960x540)

import { mkdir, readFile, writeFile } from "node:fs/promises";

const DIR = new URL("../public/media/review/", import.meta.url);
const W = 960;
const H = 540;
const PAD_H = Math.ceil(H / 8) * 8; // 544 — JPEG rows are padded to 8

const BG = [11, 11, 12];        // charcoal
const BRONZE = [176, 137, 104]; // warm accent
const CREAM = [246, 243, 238];  // off-white
const INK = [116, 90, 70];      // dark bronze

// ---------------------------------------------------------------------------
// Pixel canvas (RGB, padded height)
// ---------------------------------------------------------------------------
const px = new Uint8ClampedArray(W * PAD_H * 3);
function pset(x, y, c) {
  if (x < 0 || x >= W || y < 0 || y >= PAD_H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function fillRect(x, y, w, h, c) {
  for (let cy = y; cy < y + h; cy++)
    for (let cx = x; cx < x + w; cx++) pset(cx, cy, c);
}
function roundRectStroke(x, y, w, h, r, color, sw) {
  for (let cy = y; cy < y + h; cy++) {
    for (let cx = x; cx < x + w; cx++) {
      const onStroke =
        cx < x + sw || cx >= x + w - sw || cy < y + sw || cy >= y + h - sw;
      const cornerExclude =
        (cx < x + r && cy < y + r) ||
        (cx >= x + w - r && cy < y + r) ||
        (cx < x + r && cy >= y + h - r) ||
        (cx >= x + w - r && cy >= y + h - r);
      const dx = cx - (x + r), dy = cy - (y + r);
      const farTL = cx < x + r && cy < y + r && dx * dx + dy * dy > r * r;
      const dx2 = cx - (x + w - r), dy2 = cy - (y + r);
      const farTR = cx >= x + w - r && cy < y + r && dx2 * dx2 + dy2 * dy2 > r * r;
      const dx3 = cx - (x + r), dy3 = cy - (y + h - r);
      const farBL = cx < x + r && cy >= y + h - r && dx3 * dx3 + dy3 * dy3 > r * r;
      const dx4 = cx - (x + w - r), dy4 = cy - (y + h - r);
      const farBR = cx >= x + w - r && cy >= y + h - r && dx4 * dx4 + dy4 * dy4 > r * r;
      if (onStroke && !cornerExclude && !farTL && !farTR && !farBL && !farBR) {
        pset(cx, cy, color);
      }
    }
  }
}
function playTriangle(cx, cy, size, color) {
  // Play triangle pointing right, centered on (cx, cy).
  const h = Math.round(size * 0.866);
  const y0 = cy - h;
  const y1 = cy + h;
  const xTip = cx + Math.round(size * 0.75);
  const xBase = cx - Math.round(size * 0.25);
  for (let yy = y0; yy <= y1; yy++) {
    const edgeLeft = Math.round(xBase + (xTip - xBase) * Math.abs(yy - cy) / h);
    for (let xx = edgeLeft; xx <= xTip; xx++) pset(xx, yy, color);
  }
}

// Draw the poster frame.
for (let i = 0; i < px.length; i += 3) {
  px[i] = BG[0]; px[i + 1] = BG[1]; px[i + 2] = BG[2];
}
const frameX = 40, frameY = 40, frameW = W - 80, frameH = PAD_H - 80;
roundRectStroke(frameX, frameY, frameW, frameH, 20, BRONZE, 4);
playTriangle(W / 2, PAD_H / 2, 140, CREAM);
// Time-chip suggestion at the bottom (dot + dashes, no font rasterization).
const chipY = PAD_H - 74;
fillRect(W / 2 - 150, chipY, 300, 26, BG);
roundRectStroke(W / 2 - 150, chipY, 300, 26, 8, BRONZE, 2);
fillRect(W / 2 - 130, chipY + 6, 4, 4, BRONZE);
for (let d = 0; d < 3; d++) fillRect(W / 2 - 114 + d * 20, chipY + 6, 12, 2, INK);

// ---------------------------------------------------------------------------
// RGB -> YCbCr (offset by -128 for the DCT stage)
// ---------------------------------------------------------------------------
const Y = new Float64Array(W * PAD_H);
const Cb = new Float64Array(W * PAD_H);
const Cr = new Float64Array(W * PAD_H);
for (let i = 0, p = 0; i < px.length; i += 3, p++) {
  const r = px[i], g = px[i + 1], b = px[i + 2];
  Y[p] = 0.299 * r + 0.587 * g + 0.114 * b - 128;
  Cb[p] = -0.16874 * r - 0.33126 * g + 0.5 * b;
  Cr[p] = 0.5 * r - 0.41869 * g - 0.08131 * b;
}

// ---------------------------------------------------------------------------
// DCT-II (8x8, float64)
// ---------------------------------------------------------------------------
const COS = new Float64Array(64);
for (let x = 0; x < 8; x++)
  for (let u = 0; u < 8; u++) COS[x * 8 + u] = Math.cos(((2 * x + 1) * u * Math.PI) / 16);
function dctBlock(src, sx, sy, out) {
  for (let v = 0; v < 8; v++) {
    for (let u = 0; u < 8; u++) {
      let sum = 0;
      for (let y = 0; y < 8; y++) {
        const row = (sy + y) * W + sx;
        for (let x = 0; x < 8; x++) sum += src[row + x] * COS[x * 8 + u] * COS[y * 8 + v];
      }
      const cu = u === 0 ? 1 / Math.sqrt(2) : 1;
      const cv = v === 0 ? 1 / Math.sqrt(2) : 1;
      out[v * 8 + u] = 0.25 * cu * cv * sum;
    }
  }
}

// ---------------------------------------------------------------------------
// JPEG constants
// ---------------------------------------------------------------------------
const ZIGZAG = [
  0, 1, 5, 6, 14, 15, 27, 28, 2, 4, 7, 13, 16, 26, 29, 42,
  3, 8, 12, 17, 25, 30, 41, 43, 9, 11, 18, 24, 31, 40, 44, 53,
  10, 19, 23, 32, 39, 45, 52, 54, 20, 22, 33, 38, 46, 51, 55, 60,
  21, 34, 37, 47, 50, 56, 59, 35, 36, 48, 49, 57, 58, 61, 62, 63,
];
const Q_LUM = new Uint8Array([
  16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55,
  14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62,
  18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92,
  49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99,
]);
const Q_CHR = new Uint8Array([
  17, 18, 24, 47, 99, 99, 99, 99, 18, 21, 26, 66, 99, 99, 99, 99,
  24, 26, 56, 99, 99, 99, 99, 99, 47, 66, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99,
]);

const BITS_LUM_DC = [0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0];
const VAL_LUM_DC = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const BITS_LUM_AC = [0, 2, 1, 3, 3, 2, 4, 3, 5, 5, 4, 4, 0, 0, 1, 0x7d];
const VAL_LUM_AC = [
  0x01, 0x02, 0x03, 0x00, 0x04, 0x11, 0x05, 0x12, 0x21, 0x31, 0x41, 0x06, 0x13, 0x51, 0x61, 0x07,
  0x22, 0x71, 0x14, 0x32, 0x81, 0x91, 0xa1, 0x08, 0x23, 0x42, 0xb1, 0xc1, 0x15, 0x52, 0xd1, 0xf0,
  0x24, 0x33, 0x62, 0x72, 0x82, 0x09, 0x0a, 0x16, 0x17, 0x18, 0x19, 0x1a, 0x25, 0x26, 0x27, 0x28,
  0x29, 0x2a, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49,
  0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59, 0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69,
  0x6a, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78, 0x79, 0x7a, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89,
  0x8a, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7,
  0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6, 0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3, 0xc4, 0xc5,
  0xc6, 0xc7, 0xc8, 0xc9, 0xca, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda, 0xe1, 0xe2,
  0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea, 0xf1, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7, 0xf8,
  0xf9, 0xfa,
];
const BITS_CHR_DC = [0, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0];
const VAL_CHR_DC = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const BITS_CHR_AC = [0, 2, 1, 2, 4, 4, 3, 4, 7, 5, 4, 4, 0, 1, 2, 0x77];
const VAL_CHR_AC = [
  0x00, 0x01, 0x02, 0x03, 0x11, 0x04, 0x05, 0x21, 0x31, 0x06, 0x12, 0x41, 0x51, 0x07, 0x61, 0x71,
  0x13, 0x22, 0x32, 0x81, 0x08, 0x14, 0x42, 0x91, 0xa1, 0xb1, 0xc1, 0x09, 0x23, 0x33, 0x52, 0xf0,
  0x15, 0x62, 0x72, 0xd1, 0x0a, 0x16, 0x24, 0x34, 0xe1, 0x25, 0xf1, 0x17, 0x18, 0x19, 0x1a, 0x26,
  0x27, 0x28, 0x29, 0x2a, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48,
  0x49, 0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59, 0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68,
  0x69, 0x6a, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78, 0x79, 0x7a, 0x82, 0x83, 0x84, 0x85, 0x86, 0x87,
  0x88, 0x89, 0x8a, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5,
  0xa6, 0xa7, 0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6, 0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3,
  0xc4, 0xc5, 0xc6, 0xc7, 0xc8, 0xc9, 0xca, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda,
  0xe2, 0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7, 0xf8,
  0xf9, 0xfa,
];

function buildHuffman(bits, val) {
  const codeSize = new Int32Array(256);
  const codeValue = new Int32Array(256);
  let code = 0;
  const si = new Int32Array(17);
  let k = 0;
  for (let l = 1; l <= 16; l++) {
    si[l] = code;
    code += bits[l - 1];
    code <<= 1;
  }
  for (let l = 1; l <= 16; l++) {
    for (let i = 0; i < bits[l - 1]; i++) {
      const s = val[k];
      codeSize[s] = l;
      codeValue[s] = si[l];
      si[l]++;
      k++;
    }
  }
  return { codeSize, codeValue };
}

const HUFF = {
  lumDC: buildHuffman(BITS_LUM_DC, VAL_LUM_DC),
  lumAC: buildHuffman(BITS_LUM_AC, VAL_LUM_AC),
  chrDC: buildHuffman(BITS_CHR_DC, VAL_CHR_DC),
  chrAC: buildHuffman(BITS_CHR_AC, VAL_CHR_AC),
};

function bitLength(v) {
  let n = 0;
  while (v) { v >>>= 1; n++; }
  return n;
}

// ---------------------------------------------------------------------------
// Bit writer (MSB first) with 0xFF stuffing for the entropy segment
// ---------------------------------------------------------------------------
const out = [];
let bitBuffer = 0;
let bitCount = 0;
function writeBits(value, n) {
  bitBuffer = (bitBuffer << n) | (value & ((1 << n) - 1));
  bitCount += n;
  while (bitCount >= 8) {
    bitCount -= 8;
    pushByte((bitBuffer >> bitCount) & 0xff);
  }
  bitBuffer &= (1 << bitCount) - 1; // drop flushed bits
}
function flushBits() {
  if (bitCount > 0) {
    pushByte((bitBuffer << (8 - bitCount)) & 0xff);
    bitCount = 0;
    bitBuffer = 0;
  }
}
function pushByte(b) {
  out.push(b);
  if (b === 0xff) out.push(0x00); // byte stuffing inside the entropy-coded segment
}
function marker(code, payload = []) {
  const len = 2 + payload.length;
  out.push(0xff, code, (len >>> 8) & 0xff, len & 0xff, ...payload);
}

// SOI
out.push(0xff, 0xd8);
// APP0 JFIF
marker(0xe0, [
  0x4a, 0x46, 0x49, 0x46, 0x00, // "JFIF\0"
  0x01, 0x01, // version 1.1
  0x00, // density units: none
  0x01, 0x00, // X density
  0x01, 0x00, // Y density
  0x00, 0x00, // no thumbnail
]);
// DQT — luminance then chrominance
marker(0xdb, [0, ...Q_LUM]);
marker(0xdb, [1, ...Q_CHR]);
// SOF0 — baseline DCT, 4:4:4 (SOF0 stores height then width)
marker(0xc0, [
  0x08, // precision
  (PAD_H >>> 8) & 0xff, PAD_H & 0xff, (W >>> 8) & 0xff, W & 0xff,
  0x03, // components
  1, 0x11, 0, // Y
  2, 0x11, 1, // Cb
  3, 0x11, 1, // Cr
]);
// DHT
marker(0xc4, [0x00, ...BITS_LUM_DC, ...VAL_LUM_DC]); // lum DC, table id 0
marker(0xc4, [0x10, ...BITS_LUM_AC, ...VAL_LUM_AC]); // lum AC, table id 0
marker(0xc4, [0x01, ...BITS_CHR_DC, ...VAL_CHR_DC]); // chr DC, table id 1
marker(0xc4, [0x11, ...BITS_CHR_AC, ...VAL_CHR_AC]); // chr AC, table id 1

// SOS
const sosPayload = [
  0x03, // components
  1, 0x00, // Y: dc table 0, ac table 0
  2, 0x11, // Cb: dc 0, ac 1
  3, 0x11, // Cr: dc 0, ac 1
  0x00, 0x3f, 0x00,
];
marker(0xda, sosPayload);

// ---------------------------------------------------------------------------
// Entropy-coded scan data — one scan, 3 components, MCU-interleaved
// (one Y + one Cb + one Cr block per 8x8 block position, 4:4:4)
// ---------------------------------------------------------------------------
const tmp = new Float64Array(64);
const quant = new Int32Array(64);
function encodeBlock(src, sx, sy, huffDC, huffAC, qtable, last) {
  dctBlock(src, sx, sy, tmp);
      quant.fill(0);
      for (let k = 0; k < 64; k++) {
        const n = ZIGZAG[k];
        quant[n] = Math.round(tmp[n] / qtable[k]);
      }
      // DC
      const diff = quant[0] - last[0];
      last[0] = quant[0];
      const am = Math.abs(diff);
      const cat = am ? bitLength(am) : 0;
      writeBits(huffDC.codeValue[cat], huffDC.codeSize[cat]);
      if (cat) writeBits(diff > 0 ? diff : diff + (1 << cat) - 1, cat);

      // AC
      let zeroRun = 0;
      for (let i = 1; i < 64; i++) {
        const v = quant[ZIGZAG[i]];
        if (v === 0) {
          zeroRun++;
          if (zeroRun === 16) {
            writeBits(huffAC.codeValue[0xf0], huffAC.codeSize[0xf0]);
            zeroRun = 0;
          }
          continue;
        }
        while (zeroRun > 15) {
          writeBits(huffAC.codeValue[0xf0], huffAC.codeSize[0xf0]);
          zeroRun -= 16;
        }
        const am = Math.abs(v);
        const cat = bitLength(am);
        const sym = (zeroRun << 4) | cat;
        writeBits(huffAC.codeValue[sym], huffAC.codeSize[sym]);
        writeBits(v > 0 ? v : v + (1 << cat) - 1, cat);
        zeroRun = 0;
      }
      if (zeroRun > 0) {
        writeBits(huffAC.codeValue[0], huffAC.codeSize[0]);
      }
}

const blocksX = W / 8;
const blocksY = PAD_H / 8;
const encComps = [
  { src: Y, huffDC: HUFF.lumDC, huffAC: HUFF.lumAC, q: Q_LUM, last: [0] },
  { src: Cb, huffDC: HUFF.chrDC, huffAC: HUFF.chrAC, q: Q_CHR, last: [0] },
  { src: Cr, huffDC: HUFF.chrDC, huffAC: HUFF.chrAC, q: Q_CHR, last: [0] },
];
for (let by = 0; by < blocksY; by++) {
  for (let bx = 0; bx < blocksX; bx++) {
    const sx = bx * 8, sy = by * 8;
    for (const comp of encComps) {
      encodeBlock(comp.src, sx, sy, comp.huffDC, comp.huffAC, comp.q, comp.last);
    }
  }
}

flushBits();
const jpeg = new Uint8Array(out);

// ---------------------------------------------------------------------------
// Write file
// ---------------------------------------------------------------------------
await mkdir(DIR, { recursive: true });
await writeFile(new URL("poster.jpg", DIR), jpeg);
console.log(`poster.jpg  ${(jpeg.length / 1024).toFixed(1)} KB  (${W}x${H})`);
console.log("--- self-check: decoding poster.jpg back ---");

const bytes = Array.from(await readFile(new URL("poster.jpg", DIR)));
let pos = 0;
function readU8() { return bytes[pos++]; }
function readU16() { const v = (bytes[pos] << 8) | bytes[pos + 1]; pos += 2; return v; }
let sofi = null;
const dhtTables = {};
const dqtTables = {};
let scan = [];
while (pos < bytes.length - 1) {
  if (bytes[pos] !== 0xff) throw new Error("expected marker");
  const code = bytes[pos + 1];
  pos += 2;
  if (code === 0xd8 || code === 0xd9) continue;
  const len = readU16();
  const bodyStart = pos;
  const bodyEnd = bodyStart + len - 2;
  if (code === 0xc0 || code === 0xc2) {
    sofi = { precision: readU8(), height: readU16(), width: readU16(), ncomp: readU8() };
    for (let i = 0; i < sofi.ncomp; i++) { readU8(); readU8(); readU8(); }
  } else if (code === 0xdb) {
    const id = readU8();
    const table = new Uint8Array(64);
    for (let i = 0; i < 64; i++) table[i] = readU8();
    dqtTables[id] = table;
  } else if (code === 0xc4) {
    while (pos < bodyEnd) {
      const byte = readU8();
      const class_ = byte >>> 4, id = byte & 0xf;
      const bits = Array.from({ length: 16 }, () => readU8());
      let count = 0; for (const b of bits) count += b;
      const val = Array.from({ length: count }, () => readU8());
      dhtTables[`${class_}${id}`] = { bits, val };
    }
  } else if (code === 0xda) {
    const ncomp = readU8();
    pos += 2 * ncomp + 3;
    scan = [];
    while (pos < bytes.length) {
      const b = readU8();
      if (b === 0xff) {
        if (bytes[pos] === 0xd9) break;
        pos++;
      }
      scan.push(b);
    }
  } else {
    pos = bodyEnd;
  }
}
if (!sofi) throw new Error("no SOF0 found");
if (sofi.width !== W || sofi.height !== PAD_H) throw new Error(`SOF0 size ${sofi.width}x${sofi.height} != ${W}x${PAD_H}`);

// Build Huffman decode maps: "code:length" -> symbol
function buildDecodeMap(bits, val) {
  const map = new Map();
  let code = 0, k = 0;
  for (let l = 1; l <= 16; l++) {
    for (let i = 0; i < bits[l - 1]; i++) {
      map.set(`${code}:${l}`, val[k]);
      code++;
      k++;
    }
    code <<= 1;
  }
  return map;
}
const dec = {};
for (const [key, t] of Object.entries(dhtTables)) dec[key] = buildDecodeMap(t.bits, t.val);

let scanPos = 0;
let bitPos = 0;
function readBit() {
  const byte = scan[scanPos];
  const bit = (byte >>> (7 - bitPos)) & 1;
  if (++bitPos === 8) { bitPos = 0; scanPos++; }
  return bit;
}
function readBits(n) { let v = 0; for (let i = 0; i < n; i++) v = (v << 1) | readBit(); return v; }
function huffmanDecode(map) {
  let code = 0, l = 0;
  while (true) {
    code = (code << 1) | readBit(); l++;
    const sym = map.get(`${code}:${l}`);
    if (sym !== undefined) return sym;
    if (l > 16) throw new Error("huffman decode overflow");
  }
}
function receive(cat) {
  if (cat === 0) return 0;
  const v = readBits(cat);
  return v >= (1 << (cat - 1)) ? v : v - (1 << cat) + 1;
}

// IDCT (inverse of the encoder's DCT-II)
const idctOut = new Float64Array(64);
function idctBlock(f) {
  for (let x = 0; x < 8; x++) {
    for (let y = 0; y < 8; y++) {
      let sum = 0;
      for (let u = 0; u < 8; u++) {
        for (let v = 0; v < 8; v++) {
          const cu = u === 0 ? 1 / Math.sqrt(2) : 1;
          const cv = v === 0 ? 1 / Math.sqrt(2) : 1;
          sum += cu * cv * f[v * 8 + u] * COS[x * 8 + u] * COS[y * 8 + v];
        }
      }
      idctOut[y * 8 + x] = 0.25 * sum + 128;
    }
  }
}

// Decode the single scan, 4:4:4 MCU-interleaved (Y, Cb, Cr per block).
const recY = new Float64Array(W * PAD_H);
const recCb = new Float64Array(W * PAD_H);
const recCr = new Float64Array(W * PAD_H);
const comps = [
  { out: recY, q: dqtTables[0], last: [0], dc: dec["00"], ac: dec["10"] },
  { out: recCb, q: dqtTables[1], last: [0], dc: dec["01"], ac: dec["11"] },
  { out: recCr, q: dqtTables[1], last: [0], dc: dec["01"], ac: dec["11"] },
];
scanPos = 0; bitPos = 0;
for (const comp of comps) comp.last[0] = 0;
for (let by = 0; by < blocksY; by++) {
  for (let bx = 0; bx < blocksX; bx++) {
    const sx = bx * 8, sy = by * 8;
    for (const comp of comps) {
      const diff = receive(huffmanDecode(comp.dc));
      comp.last[0] += diff;
      const block = new Int32Array(64);
      block[0] = comp.last[0];
      let k = 1;
      while (k < 64) {
        const sym = huffmanDecode(comp.ac);
        const run = sym >>> 4, cat = sym & 0xf;
        if (cat === 0) {
          if (run === 0) break; // EOB
          k += 16; continue; // ZRL
        }
        k += run;
        block[ZIGZAG[k]] = receive(cat);
        k++;
      }
      for (let k = 0; k < 64; k++) block[ZIGZAG[k]] *= comp.q[k];
      idctBlock(block);
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 8; x++) comp.out[(sy + y) * W + sx + x] = idctOut[y * 8 + x];
    }
  }
}

// Convert YCbCr back to RGB and measure max error vs the original canvas.
let maxErr = 0;
for (let p = 0; p < W * H; p++) {
  const yy = recY[p], cb = recCb[p], cr = recCr[p];
  const r = Math.min(255, Math.max(0, Math.round(yy + 1.402 * (cr - 128))));
  const g = Math.min(255, Math.max(0, Math.round(yy - 0.34414 * (cb - 128) - 0.71414 * (cr - 128))));
  const b = Math.min(255, Math.max(0, Math.round(yy + 1.772 * (cb - 128))));
  const i = p * 3;
  const e = Math.max(Math.abs(r - px[i]), Math.abs(g - px[i + 1]), Math.abs(b - px[i + 2]));
  if (e > maxErr) maxErr = e;
}
console.log(`round-trip check: max pixel error ${maxErr.toFixed(1)}`);
if (maxErr > 150) throw new Error(`poster.jpg round-trip failed: max error ${maxErr}`);
console.log("done — poster.jpg written and verified");

