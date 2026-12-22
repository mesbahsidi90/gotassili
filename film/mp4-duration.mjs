/**
 * The browser records MP4 in fragments and leaves out the total length of the fragments (the `mehd` box),
 * so some players show a wrong length. This adds it. Returns the file unchanged if it is already there.
 */
export function withDuration(b) {
  const boxes = (from, to) => { const r = []; for (let p = from; p + 8 <= to;) { const n = b.readUInt32BE(p); if (n < 8) break; r.push({ type: b.toString('latin1', p + 4, p + 8), at: p, size: n }); p += n; } return r; };
  const top = boxes(0, b.length), moov = top.find((x) => x.type === 'moov'); if (!moov) return b;
  const inner = boxes(moov.at + 8, moov.at + moov.size), mvhd = inner.find((x) => x.type === 'mvhd'), mvex = inner.find((x) => x.type === 'mvex');
  if (!mvhd || !mvex || boxes(mvex.at + 8, mvex.at + mvex.size).some((x) => x.type === 'mehd')) return b;
  const duration = b[mvhd.at + 8] === 1 ? b.readBigUInt64BE(mvhd.at + 32) : BigInt(b.readUInt32BE(mvhd.at + 24));
  const mehd = Buffer.alloc(20); mehd.writeUInt32BE(20, 0); mehd.write('mehd', 4, 'latin1'); mehd[8] = 1; mehd.writeBigUInt64BE(duration, 12);
  const at = mvex.at + 8, out = Buffer.concat([b.subarray(0, at), mehd, b.subarray(at)]);
  out.writeUInt32BE(moov.size + 20, moov.at); out.writeUInt32BE(mvex.size + 20, mvex.at);
  for (const x of top.filter((t) => t.type === 'mfra')) for (const f of boxes(x.at + 8, x.at + x.size).filter((t) => t.type === 'tfra')) { // the seek table holds file positions
    const p = f.at + 12, v1 = b[f.at + 8] === 1, s = b.readUInt32BE(p + 4), step = (v1 ? 16 : 8) + ((s >> 4) & 3) + ((s >> 2) & 3) + (s & 3) + 3;
    for (let i = 0, n = b.readUInt32BE(p + 8), q = p + 12; i < n; i++, q += step) { if (v1) out.writeBigUInt64BE(b.readBigUInt64BE(q + 8) + 20n, q + 28); else out.writeUInt32BE(b.readUInt32BE(q + 4) + 20, q + 24); }
  }
  return out;
}
