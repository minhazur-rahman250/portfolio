import { readFileSync } from 'node:fs';
import sharp from 'sharp';
const b = readFileSync('public/dots/portrait.bin');
let s = '';
for (let i = 0; i < b.length; i += 8)
  s += `<circle cx="${(620 + (b.readUInt16LE(i) / 65535) * 600).toFixed(1)}" cy="${(24 + (b.readUInt16LE(i + 2) / 65535) * 610).toFixed(1)}" r="1.9" fill="rgb(${b[i + 4]},${b[i + 5]},${b[i + 6]})"/>`;
await sharp(
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#dfe5ea"/>${s}<g font-family="Arial" fill="#14202a"><text x="60" y="250" font-size="82" font-weight="800">Md Minhazur</text><text x="60" y="338" font-size="82" font-weight="800">Rahman</text><text x="62" y="400" font-size="34" fill="#40505c">Full-stack software engineer</text><text x="62" y="560" font-size="24" fill="#40505c">Drawn with 16,516 dots, one for every</text><text x="62" y="592" font-size="24" fill="#40505c">10,000 people counted in Bangladesh</text></g></svg>`,
  ),
)
  .png({ palette: true })
  .toFile('public/og.png');
