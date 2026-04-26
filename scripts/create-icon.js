const fs = require("fs");
const path = require("path");

const size = 256;
const pixelBytes = size * size * 4;
const maskStride = Math.ceil(size / 32) * 4;
const maskBytes = maskStride * size;
const dibBytes = 40 + pixelBytes + maskBytes;
const iconBytes = 6 + 16 + dibBytes;
const outDir = path.join(__dirname, "..", "build");
const outPath = path.join(outDir, "icon.ico");

fs.mkdirSync(outDir, { recursive: true });

const buffer = Buffer.alloc(iconBytes);
let offset = 0;

function u16(value) {
  buffer.writeUInt16LE(value, offset);
  offset += 2;
}

function u32(value) {
  buffer.writeUInt32LE(value, offset);
  offset += 4;
}

u16(0);
u16(1);
u16(1);

buffer[offset++] = 0;
buffer[offset++] = 0;
buffer[offset++] = 0;
buffer[offset++] = 0;
u16(1);
u16(32);
u32(dibBytes);
u32(22);

u32(40);
u32(size);
u32(size * 2);
u16(1);
u16(32);
u32(0);
u32(pixelBytes);
u32(0);
u32(0);
u32(0);
u32(0);

function lerp(a, b, t) {
  return Math.round(a + (b - a) * t);
}

for (let y = size - 1; y >= 0; y -= 1) {
  for (let x = 0; x < size; x += 1) {
    const cx = x - size / 2;
    const cy = y - size / 2;
    const dist = Math.sqrt(cx * cx + cy * cy) / (size / 2);
    const roundedBox = Math.max(Math.abs(cx), Math.abs(cy)) / (size / 2);
    const isCard = roundedBox < 0.78 || dist < 0.93;
    const isMLeft = x > 72 && x < 96 && y > 70 && y < 184;
    const isMRight = x > 160 && x < 184 && y > 70 && y < 184;
    const isMPeakLeft = Math.abs(y - (184 - (x - 96) * 1.3)) < 13 && x >= 96 && x < 128;
    const isMPeakRight = Math.abs(y - (142 + (x - 128) * 1.3)) < 13 && x >= 128 && x <= 160;
    const isLetter = isMLeft || isMRight || isMPeakLeft || isMPeakRight;

    let r = lerp(24, 42, y / size);
    let g = lerp(31, 42, x / size);
    let b = lerp(37, 54, (x + y) / (size * 2));
    let a = isCard ? 255 : 0;

    if (isLetter) {
      r = 197;
      g = 154;
      b = 255;
      a = 255;
    }

    buffer[offset++] = b;
    buffer[offset++] = g;
    buffer[offset++] = r;
    buffer[offset++] = a;
  }
}

offset += maskBytes;
fs.writeFileSync(outPath, buffer);
console.log(`Created ${outPath}`);
