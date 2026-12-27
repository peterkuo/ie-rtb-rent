// Custom geometric house & statutory cap emblem for IE RTB Rent & Notice Calc.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function isRoofOrHouseInk(nx, ny) {
  // Normalized coordinates [-0.5, 0.5]
  // Pitched roof chevron + clean house body + inner 2% / document bar
  const ax = Math.abs(nx);
  // Roof: triangle outline from y=-0.30 at x=0 down to y=-0.02 at |x|=0.31
  const roofLineY = -0.30 + ax * 0.90;
  if (ax <= 0.31 && ny >= roofLineY && ny <= roofLineY + 0.068) return true;
  // Walls (left & right pillars)
  if (ny >= -0.04 && ny <= 0.28 && ax >= 0.16 && ax <= 0.225) return true;
  // Base line
  if (ny >= 0.22 && ny <= 0.285 && ax <= 0.225) return true;
  // Inner horizontal document rule / lintel
  if (ny >= 0.045 && ny <= 0.105 && ax <= 0.095) return true;
  return false;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n - 0.5;
      const ny = (y + 0.5) / n - 0.5;
      const ink = isRoofOrHouseInk(nx, ny);
      data.writeUIntBE(ink ? 0xf5f3ec : 0x285441, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
