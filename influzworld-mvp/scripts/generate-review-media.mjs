#!/usr/bin/env node
// scripts/generate-review-media.mjs
// Generates the LOCAL assets used by the front-page review timeline card.
//
// No paid APIs, no ffmpeg, no network: everything is synthesized in Node.
//
// Outputs:
//   public/media/review/review-placeholder.mp4  — tiny H.264 (Baseline) clip,
//                                                 ~4 s at 160x96, black frames.
//   public/media/review/review-poster.png       — 960x540 local poster frame.
//
// The MP4 is intentionally minimal: it exists so the review card has a real
// playable local video with a working play/pause, scrubber and duration badge.
// Replace review-placeholder.mp4 with a real encode (moov before mdat) when
// one is available; keep the filename. See public/media/review/README.md.

import { mkdir, writeFile } from "node:fs/promises";
import { deflateRawSync } from "node:zlib";

const ROOT = new URL("../", import.meta.url);
const DIR = new URL("public/media/review/", ROOT);

// CRC32 (table-based, version-safe).
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32Buf(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// ---------------------------------------------------------------------------
// Minimal H.264 NAL units for a 160x96 black I-frame (I_PCM macroblock).
// Baseline profile, level 3.0. RBSP (no emulation prevention) for MP4 storage.
// ---------------------------------------------------------------------------
const WIDTH = 160;
const HEIGHT = 96;
const sps = new Uint8Array([0x67, 0x42, 0x00, 0x1e, 0xf6, 0xf2]);
const pps = new Uint8Array([0x68, 0xce, 0x38, 0x80]);

function ue(v) {
  const bits = [];
  let x = v + 1;
  let n = 0;
  while (x) { bits.unshift(x & 1); x >>= 1; n++; }
  return [...Array(n - 1).fill(0), ...bits];
}
function bitsToBytes(bits) {
  const out = [];
  let acc = 0, len = 0;
  for (const b of bits) { acc = (acc << 1) | b; len++; if (len === 8) { out.push(acc); acc = 0; len = 0; } }
  if (len > 0) out.push(acc << (8 - len));
  return new Uint8Array(out);
}

const sliceHeaderBits = [
  1, // first_mb_in_slice ue(0)
  ...ue(7), // slice_type ue(7) = I slice
  1, // pic_parameter_set_id ue(0)
  0, 0, 0, 0, // frame_num u(4)
  1, // idr_pic_id ue(0)
  0, 0, 0, 0, // pic_order_cnt_lsb u(4)
  1, 0, // dec_ref_pic_marking flags
];
const mbTypeBits = [...ue(5), 1]; // I_PCM mb_type ue(5) + rbsp stop bit
while (mbTypeBits.length % 8 !== 0) mbTypeBits.push(0); // byte align before PCM

const sliceHeader = bitsToBytes([...sliceHeaderBits, ...mbTypeBits]);

const luma = new Uint8Array(WIDTH * HEIGHT).fill(0x00);
const chroma = new Uint8Array((WIDTH / 2) * (HEIGHT / 2) * 2).fill(0x80);
const pcmPayload = new Uint8Array([...sliceHeader, ...luma, ...chroma]);

function nalUnit(type, payload) {
  const header = new Uint8Array([0 | (3 << 5) | type]);
  return new Uint8Array([...header, ...payload]);
}
const idrNal = nalUnit(5, pcmPayload);

function sampleBytes() {
  const len = new DataView(new ArrayBuffer(4));
  len.setUint32(0, idrNal.length, false);
  return new Uint8Array([...new Uint8Array(len.buffer), ...idrNal]);
}

const SAMPLE_DURATION = 600;
const SAMPLE_COUNT = 4;
const MDHD_DURATION = SAMPLE_DURATION * SAMPLE_COUNT;

// ---------------------------------------------------------------------------
// MP4 box builders
// ---------------------------------------------------------------------------
function box(type, ...children) {
  const body = new Uint8Array(children.reduce((sum, c) => sum + c.length, 0));
  let off = 0;
  for (const c of children) { body.set(c, off); off += c.length; }
  const size = 8 + body.length;
  const out = new Uint8Array(size);
  const view = new DataView(out.buffer);
  view.setUint32(0, size, false);
  out.set(new TextEncoder().encode(type), 4);
  out.set(body, 8);
  return out;
}
function fullBox(type, version = 0, flags = 0, ...children) {
  const header = new Uint8Array([version, (flags >>> 16) & 0xff, (flags >>> 8) & 0xff, flags & 0xff]);
  return box(type, header, ...children);
}
function uint32(v) { return new Uint8Array([v >>> 24, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff]); }
function uint16(v) { return new Uint8Array([v >>> 8, v & 0xff]); }
function fixed32(v) { return uint32(Math.round(v * 65536)); }
function fixed16(v) { return uint16(Math.round(v * 256)); }

// mvhd
const mvhd = fullBox("mvhd", 0, 0,
  uint32(0), uint32(0),
  uint32(1000), uint32(MDHD_DURATION),
  fixed32(1.0),
  fixed16(1.0), new Uint8Array([0, 0]),
  uint32(0x10000), uint32(0), uint32(0),
  uint32(0), uint32(0x10000), uint32(0),
  uint32(0), uint32(0), uint32(0x40000000),
  uint32(0), uint32(0), uint32(0), uint32(0),
  uint32(0)
);

// tkhd
const tkhd = fullBox("tkhd", 0, 0x000007,
  uint32(0), uint32(0), uint32(1), uint32(0),
  uint32(MDHD_DURATION),
  new Uint8Array(4),
  uint16(0), uint16(0),
  fixed16(1.0), new Uint8Array(2),
  uint32(0x10000), uint32(0), uint32(0),
  uint32(0), uint32(0x10000), uint32(0),
  uint32(0), uint32(0), uint32(0x40000000),
  uint16(WIDTH), uint16(HEIGHT)
);

// mdhd
const mdhd = fullBox("mdhd", 0, 0,
  uint32(0), uint32(0),
  uint32(SAMPLE_DURATION), uint32(MDHD_DURATION),
  uint16(0x55c4), uint16(0)
);

// hdlr
const hdlrName = new TextEncoder().encode("VideoHandler\0");
const hdlr = box("hdlr",
  new Uint8Array([0, 0, 0, 0]),
  new TextEncoder().encode("vide"),
  new Uint8Array(12),
  hdlrName
);

// vmhd
const vmhd = fullBox("vmhd", 0, 0,
  uint16(0), new Uint8Array([0, 0, 0, 0, 0, 0])
);

const urlBox = box("url ", new Uint8Array([0, 0, 0, 1]));
const dref = box("dref", new Uint8Array([0, 0, 0, 0]), uint32(1), urlBox);
const dinf = box("dinf", dref);

// avcC
const avcC = new Uint8Array([
  1,
  sps[1], sps[2], sps[3],
  0xfc | 1,
  0x00, sps.length, ...sps,
  1,
  0x00, pps.length, ...pps
]);

const compressorName = new Uint8Array(32);
const avc1 = box("avc1",
  new Uint8Array(6),
  uint16(1),
  uint16(0), uint16(0),
  uint32(0), uint32(0), uint32(0),
  uint16(WIDTH), uint16(HEIGHT),
  uint32(0x00480000), uint32(0x00480000),
  uint32(0),
  uint16(1),
  compressorName, uint16(24), uint16(0xffff),
  box("avcC", avcC),
  box("esds", new Uint8Array([
    0, 0, 0, 0,
    0x03, 0x13, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x04, 0x09, 0x21, 0x11, 0x00, 0x05, 0x00, 0x01, 0x00, 0x03, 0x01, 0x28
  ]))
);

const stsd = box("stsd", new Uint8Array([0, 0, 0, 0]), uint32(1), avc1);
const stts = fullBox("stts", 0, 0, uint32(1), uint32(SAMPLE_COUNT), uint32(SAMPLE_DURATION));
const stsc = fullBox("stsc", 0, 0, uint32(1), uint32(1), uint32(SAMPLE_COUNT), uint32(1));
const sampleSize = sampleBytes().length;
const stsz = fullBox("stsz", 0, 0,
  uint32(sampleSize), uint32(SAMPLE_COUNT),
  ...Array(SAMPLE_COUNT).fill(0).flatMap(() => uint32(sampleSize)));
const stco = fullBox("stco", 0, 0, uint32(1), uint32(0));

const stbl = box("stbl", stsd, stts, stsc, stsz, stco);
const minf = box("minf", vmhd, dinf, stbl);
const mdia = box("mdia", mdhd, hdlr, minf);
const trak = box("trak", tkhd, mdia);

// First pass sizes moov so the stco chunk offset can point past it (mdat follows moov).
const moovForSize = box("moov", mvhd, trak);
const moovSize = moovForSize.length;
const stcoPatched = fullBox("stco", 0, 0, uint32(1), uint32(moovSize + 8));
const stblFinal = box("stbl", stsd, stts, stsc, stsz, stcoPatched);
const minfFinal = box("minf", vmhd, dinf, stblFinal);
const mdiaFinal = box("mdia", mdhd, hdlr, minfFinal);
const trakFinal = box("trak", tkhd, mdiaFinal);
const moov = box("moov", mvhd, trakFinal);

const mdatSamples = Array(SAMPLE_COUNT).fill(0).map(sampleBytes);
const mdatBody = new Uint8Array(mdatSamples.reduce((sum, c) => sum + c.length, 0));
let mOff = 0;
for (const s of mdatSamples) { mdatBody.set(s, mOff); mOff += s.length; }
const mdat = box("mdat", mdatBody);
const ftyp = box("ftyp",
  new TextEncoder().encode("mp42"), uint32(0),
  new TextEncoder().encode("mp42"), new TextEncoder().encode("isom"));

const mp4 = new Uint8Array([...ftyp, ...moov, ...mdat]);

// ---------------------------------------------------------------------------
// Poster PNG (960x540): charcoal bg, bronze frame, play triangle, time chip.
// ---------------------------------------------------------------------------
const PW = 960, PH = 540;
const STRIDE = PW * 4;
const px = new Uint8Array(STRIDE * PH);
const BG = [11, 11, 12];
const BRONZE = [176, 137, 104];
const CREAM = [246, 243, 238];

function fillRect(x, y, w, h, color) {
  for (let cy = y; cy < y + h; cy++) {
    if (cy < 0 || cy >= PH) continue;
    const base = cy * STRIDE + x * 4;
    for (let cx = x; cx < x + w; cx++) {
      if (cx < 0 || cx >= PW) continue;
      px[base + (cx - x) * 4] = color[0];
      px[base + (cx - x) * 4 + 1] = color[1];
      px[base + (cx - x) * 4 + 2] = color[2];
      px[base + (cx - x) * 4 + 3] = 255;
    }
  }
}
function roundRectStroke(x, y, w, h, r, color, sw) {
  for (let cy = y; cy < y + h; cy++) {
    if (cy < 0 || cy >= PH) continue;
    for (let cx = x; cx < x + w; cx++) {
      if (cx < 0 || cx >= PW) continue;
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
        const base = cy * STRIDE + cx * 4;
        px[base] = color[0]; px[base + 1] = color[1]; px[base + 2] = color[2]; px[base + 3] = 255;
      }
    }
  }
}

for (let i = 0; i < px.length; i += 4) {
  px[i] = BG[0]; px[i + 1] = BG[1]; px[i + 2] = BG[2]; px[i + 3] = 255;
}

roundRectStroke(40, 40, PW - 80, PH - 80, 20, BRONZE, 4);

const cx = PW / 2, cy = PH / 2, ts = 46;
for (let yy = cy - ts; yy <= cy + ts; yy++) {
  const half = Math.max(0, ts - Math.abs(yy - cy));
  for (let xx = cx - ts; xx <= cx - ts + 2 * half; xx++) {
    if (yy < 0 || yy >= PH || xx < 0 || xx >= PW) continue;
    const base = yy * STRIDE + xx * 4;
    px[base] = CREAM[0]; px[base + 1] = CREAM[1]; px[base + 2] = CREAM[2]; px[base + 3] = 255;
  }
}

const chipY = PH - 74;
fillRect(PW / 2 - 150, chipY, 300, 26, BG);
roundRectStroke(PW / 2 - 150, chipY, 300, 26, 8, BRONZE, 2);
fillRect(PW / 2 - 130, chipY + 6, 4, 4, BRONZE);
for (let d = 0; d < 3; d++) fillRect(PW / 2 - 114 + d * 20, chipY + 6, 12, 2, [116, 90, 70]);

// ---------------------------------------------------------------------------
// PNG encoder
// ---------------------------------------------------------------------------
function chunk(type, data) {
  const crcInput = new Uint8Array([...new TextEncoder().encode(type), ...data]);
  const crc = crc32Buf(crcInput);
  const len = new Uint8Array([0, 0, 0, data.length]);
  return new Uint8Array([...len, ...new TextEncoder().encode(type), ...data, ...uint32(crc)]);
}

const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const ihdrBody = new Uint8Array([...uint32(PW), ...uint32(PH), 8, 6, 0, 0, 0]);
const raw = new Uint8Array(PH * (1 + STRIDE));
for (let y = 0; y < PH; y++) {
  raw[y * (1 + STRIDE)] = 0;
  raw.set(px.subarray(y * STRIDE, (y + 1) * STRIDE), y * (1 + STRIDE) + 1);
}
const idat = chunk("IDAT", deflateRawSync(raw));
const iend = chunk("IEND", new Uint8Array(0));
const png = new Uint8Array([...pngHeader, ...chunk("IHDR", ihdrBody), ...idat, ...iend]);

await mkdir(DIR, { recursive: true });
await writeFile(new URL("review-placeholder.mp4", DIR), mp4);
await writeFile(new URL("review-poster.png", DIR), png);

const sizeKB = (b) => (b.length / 1024).toFixed(1);
console.log(`review-placeholder.mp4  ${sizeKB(mp4)} KB  (${WIDTH}x${HEIGHT}, ~${SAMPLE_COUNT} s, H.264 Baseline)`);
console.log(`review-poster.png       ${sizeKB(png)} KB  (${PW}x${PH})`);
console.log("done — assets written to public/media/review/");