import fs from 'node:fs';
import * as hb from 'harfbuzzjs';
/** Shapes text with a font file; returns {svg, width}: glyph paths with y down, origin at the baseline start. */
export function shape(fontFile, text, size) {
  const face = new hb.Face(new hb.Blob(fs.readFileSync(fontFile)), 0);
  const font = new hb.Font(face);
  const k = size / face.upem;
  const buf = new hb.Buffer(); buf.addText(text); buf.guessSegmentProperties();
  hb.shape(font, buf);
  let x = 0; const parts = [];
  for (const g of buf.getGlyphInfosAndPositions()) {
    const p = font.glyphToPath(g.codepoint);
    if (p) parts.push(`<path transform="translate(${((x + g.xOffset) * k).toFixed(2)} ${(-g.yOffset * k).toFixed(2)}) scale(${k.toFixed(5)} ${(-k).toFixed(5)})" d="${p}"/>`);
    x += g.xAdvance;
  }
  return { svg: parts.join(''), width: x * k };
}
