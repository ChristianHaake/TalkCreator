import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { create } from 'fontkit';
import fonts from 'pdfmake/build/vfs_fonts.js';

// Run after any pdfmake update. Runtime preflight needs only compact cmap ranges,
// not a second font engine; unit tests verify these against the exact VFS bytes.
const result = {};
for (const name of ['Roboto-Regular.ttf', 'Roboto-Medium.ttf']) {
  const bytes = Buffer.from(fonts[name], 'base64');
  const face = create(bytes);
  const ranges = [];
  for (const point of [...face.characterSet].filter(point => face.hasGlyphForCodePoint(point)).sort((a, b) => a - b)) {
    const last = ranges.at(-1);
    if (last && last[1] + 1 === point) last[1] = point;
    else ranges.push([point, point]);
  }
  result[name] = { sha256: createHash('sha256').update(bytes).digest('hex'), ranges };
}
writeFileSync(new URL('../src/features/export/pdfFontCoverage.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
