/**
 * Builds the desktop shortcut's icon from the deck's own mark — through
 * headless Chrome's canvas, the same way crop-image.cjs rasterises: there is
 * no image library in this project and there is not going to be.
 *
 * The mark (uploads/ngi-mark-*.png, the same file the collapsed nav rail
 * shows) is drawn centred on a navy rounded square at six sizes a Windows
 * icon actually uses (16 to 256px), each PNG-encoded, then packed by hand
 * into one real .ico container — the modern format, where an icon "image"
 * is just an embedded PNG, which every Windows since Vista reads.
 *
 *   node tools/build-desktop-icon.cjs --port 9455
 */
const fs = require('fs');
const path = require('path');
const { connect, evaluate } = require('./lib/cdp.cjs');

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};

const ROOT = path.join(__dirname, '..');
const MARK = path.join(ROOT, 'backend', 'uploads', 'ngi-mark-9aef6887fa474ef2.png');
const OUT = path.join(ROOT, 'NGI Presentation.ico');
const SIZES = [16, 32, 48, 64, 128, 256];
/* The deck's own two colours (see CLAUDE.md, "Five colours, and nothing
   else"): navy #171F48, orange #EF8324. */
const NAVY = '#171F48';
const ORANGE = '#EF8324';

(async () => {
  const dataUrl = `data:image/png;base64,${fs.readFileSync(MARK).toString('base64')}`;
  const cdp = await connect(Number(arg('port', 9455)));
  await evaluate(cdp, `(async () => {
    window.__draw = (size, src, navy, orange) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const ctx = c.getContext('2d');
        // A navy rounded square, so the mark reads as a tile on the taskbar
        // and the desktop the way every other app icon does.
        const r = size * 0.22;
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.arcTo(size, 0, size, size, r);
        ctx.arcTo(size, size, 0, size, r);
        ctx.arcTo(0, size, 0, 0, r);
        ctx.arcTo(0, 0, size, 0, r);
        ctx.closePath();
        ctx.fillStyle = navy;
        ctx.fill();
        // A thin orange rule across the top, the deck's own accent mark.
        if (size >= 32) {
          ctx.fillStyle = orange;
          ctx.fillRect(r * 0.5, size * 0.06, size - r, Math.max(1, size * 0.028));
        }
        // The mark itself, contained with a margin, on the lower two-thirds
        // so the orange rule and the mark never collide at small sizes.
        const pad = size * 0.2;
        const top = size >= 32 ? size * 0.16 : 0;
        const boxW = size - pad * 2, boxH = size - top - pad;
        const ratio = Math.min(boxW / img.width, boxH / img.height);
        const w = img.width * ratio, h = img.height * ratio;
        const x = (size - w) / 2, y = top + (boxH - h) / 2;
        ctx.drawImage(img, x, y, w, h);
        resolve(c.toDataURL('image/png').split(',')[1]);
      };
      img.onerror = reject;
      img.src = src;
    });
  })()`);

  const frames = [];
  for (const size of SIZES) {
    const b64 = await evaluate(cdp, `window.__draw(${size}, ${JSON.stringify(dataUrl)}, ${JSON.stringify(NAVY)}, ${JSON.stringify(ORANGE)})`);
    frames.push({ size, png: Buffer.from(b64, 'base64') });
  }
  cdp.close();

  // ICONDIR (6 bytes) + one ICONDIRENTRY (16 bytes) per frame, then the PNGs
  // themselves back to back — the "modern" .ico layout.
  const dir = Buffer.alloc(6 + 16 * frames.length);
  dir.writeUInt16LE(0, 0);       // reserved
  dir.writeUInt16LE(1, 2);       // type: icon
  dir.writeUInt16LE(frames.length, 4);
  let offset = dir.length;
  frames.forEach((f, i) => {
    const e = 6 + i * 16;
    const wh = f.size >= 256 ? 0 : f.size; // 0 means 256 in the ICO format
    dir.writeUInt8(wh, e);        // width
    dir.writeUInt8(wh, e + 1);    // height
    dir.writeUInt8(0, e + 2);     // palette
    dir.writeUInt8(0, e + 3);     // reserved
    dir.writeUInt16LE(1, e + 4);  // colour planes
    dir.writeUInt16LE(32, e + 6); // bits per pixel
    dir.writeUInt32LE(f.png.length, e + 8);
    dir.writeUInt32LE(offset, e + 12);
    offset += f.png.length;
  });
  fs.writeFileSync(OUT, Buffer.concat([dir, ...frames.map((f) => f.png)]));
  console.log('wrote', OUT, `(${frames.length} sizes, ${fs.statSync(OUT).size} bytes)`);
})();
