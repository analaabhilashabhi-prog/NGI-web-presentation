#!/usr/bin/env node
/**
 * Moves an MP4's `moov` atom ahead of its media so the browser can start
 * playing from the first bytes (what ffmpeg's `-movflags +faststart` does).
 * There is no ffmpeg here, and the job is small: copy the file with `moov`
 * first and add its size to every chunk offset in `stco` / `co64`, since the
 * media they point into has moved down by exactly that much.
 *
 *   node tools/mp4-faststart.cjs <in.mp4> <out.mp4>
 *
 * A file that is already fast-start is copied as it is.
 */
const fs = require('fs');

const [src, dst] = process.argv.slice(2);
if (!src || !dst) { console.error('usage: mp4-faststart <in> <out>'); process.exit(1); }

const buf = fs.readFileSync(src);
const top = [];
for (let off = 0; off < buf.length;) {
  let size = buf.readUInt32BE(off);
  const type = buf.toString('latin1', off + 4, off + 8);
  let head = 8;
  if (size === 1) { size = Number(buf.readBigUInt64BE(off + 8)); head = 16; }
  if (size === 0) size = buf.length - off;
  top.push({ type, off, size, head });
  off += size;
}
const moov = top.find((a) => a.type === 'moov');
const mdat = top.find((a) => a.type === 'mdat');
if (!moov || !mdat) throw new Error('no moov or mdat');
if (moov.off < mdat.off) { fs.copyFileSync(src, dst); console.log('  already fast-start, copied'); process.exit(0); }

const box = Buffer.from(buf.subarray(moov.off, moov.off + moov.size));
const shift = moov.size;
const CONTAINERS = new Set(['moov', 'trak', 'mdia', 'minf', 'stbl', 'edts', 'dinf', 'udta']);
let patched = 0;
(function walk(start, end) {
  for (let off = start; off < end;) {
    const size = box.readUInt32BE(off);
    const type = box.toString('latin1', off + 4, off + 8);
    if (size < 8) break;
    if (CONTAINERS.has(type)) walk(off + 8, off + size);
    else if (type === 'stco') {
      const n = box.readUInt32BE(off + 12);
      for (let i = 0; i < n; i++) { const p = off + 16 + i * 4; box.writeUInt32BE(box.readUInt32BE(p) + shift, p); }
      patched += n;
    } else if (type === 'co64') {
      const n = box.readUInt32BE(off + 12);
      for (let i = 0; i < n; i++) { const p = off + 16 + i * 8; box.writeBigUInt64BE(box.readBigUInt64BE(p) + BigInt(shift), p); }
      patched += n;
    }
    off += size;
  }
})(8, box.length);

/* stco offsets are 32-bit: refuse rather than wrap. */
if (buf.length + shift > 0xffffffff && !box.includes('co64')) throw new Error('file too large for stco');

const out = fs.openSync(dst, 'w');
for (const a of top) {
  if (a.type === 'moov') continue;
  if (a === mdat) fs.writeSync(out, box);
  fs.writeSync(out, buf, a.off, a.size);
}
fs.closeSync(out);
console.log(`  moov (${moov.size} bytes) moved ahead of mdat, ${patched} chunk offsets shifted`);
