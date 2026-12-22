/**
 * The browser records MP4 in fragments (one every few seconds) with no index, so a player has to visit every
 * fragment before it can start: 10 s and more on a slow connection. This rewrites the file with one index at the
 * front, followed by the same picture and sound data. Nothing is re-encoded.
 *
 *   node film/mp4-flat.mjs file.mp4 [more.mp4]    rewrites files in place
 */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const boxes = (b, from, to) => {
  const r = [];
  for (let p = from; p + 8 <= to; ) {
    const size = b.readUInt32BE(p);
    if (size < 8 || p + size > to) throw new Error(`Unexpected MP4 box at ${p}`);
    r.push({ type: b.toString('latin1', p + 4, p + 8), at: p, end: p + size });
    p += size;
  }
  return r;
};
const inside = (b, x) => boxes(b, x.at + 8, x.end);
const box = (type, ...parts) => {
  const body = Buffer.concat(parts), head = Buffer.alloc(8);
  head.writeUInt32BE(body.length + 8); head.write(type, 4, 'latin1');
  return Buffer.concat([head, body]);
};
const u32 = (list) => { const o = Buffer.alloc(list.length * 4); list.forEach((v, i) => o.writeUInt32BE(v, i * 4)); return o; };
/** [value, value, …] as [count, value] pairs */
const runs = (list) => list.reduce((r, v) => { if (r.length && r.at(-1)[1] === v) r.at(-1)[0]++; else r.push([1, v]); return r; }, []);

/** Every sample (one picture, or one slice of sound) of each track: where it is, its size, start and length. */
function readTracks(b, moov, top) {
  const tracks = inside(b, moov).filter((x) => x.type === 'trak').map((trak) => {
    const parts = inside(b, trak), tkhd = parts.find((x) => x.type === 'tkhd'), mdia = inside(b, parts.find((x) => x.type === 'mdia'));
    const mdhd = mdia.find((x) => x.type === 'mdhd'), hdlr = mdia.find((x) => x.type === 'hdlr');
    if (b[mdhd.at + 8] !== 1 || b[tkhd.at + 8] !== 1) throw new Error('Unexpected MP4 header version');
    return { trak, id: b.readUInt32BE(tkhd.at + 28), scale: b.readUInt32BE(mdhd.at + 28), video: b.toString('latin1', hdlr.at + 16, hdlr.at + 20) === 'vide', samples: [] };
  });
  for (const moof of top.filter((x) => x.type === 'moof')) for (const traf of inside(b, moof).filter((x) => x.type === 'traf')) {
    const parts = inside(b, traf), tfhd = parts.find((x) => x.type === 'tfhd'), tfdt = parts.find((x) => x.type === 'tfdt');
    const track = tracks.find((t) => t.id === b.readUInt32BE(tfhd.at + 12)), last = track.samples.at(-1);
    let time = b[tfdt.at + 8] === 1 ? Number(b.readBigUInt64BE(tfdt.at + 12)) : b.readUInt32BE(tfdt.at + 12);
    if (last) last.length = time - last.time; else if (time) throw new Error('A track does not start at 0');
    for (const trun of parts.filter((x) => x.type === 'trun')) {
      const flags = b.readUIntBE(trun.at + 9, 3);
      if ((flags & 0x301) !== 0x301 || flags & 0x800) throw new Error('Unexpected MP4 fragment layout');
      let data = moof.at + b.readInt32BE(trun.at + 16), p = trun.at + 20 + (flags & 4 ? 4 : 0);
      for (let n = b.readUInt32BE(trun.at + 12); n > 0; n--, p += flags & 0x400 ? 12 : 8) {
        const length = b.readUInt32BE(p), size = b.readUInt32BE(p + 4);
        track.samples.push({ at: data, size, time, length, key: !track.video || hasKeyPicture(b, data, size) });
        data += size; time += length;
      }
    }
  }
  return tracks;
}
/** H.264: a picture that needs no earlier one (NAL type 5) */
function hasKeyPicture(b, at, size) {
  for (let p = at; p + 5 <= at + size; p += 4 + b.readUInt32BE(p)) if ((b[p + 4] & 31) === 5) return true;
  return false;
}

export function flatten(b) {
  const top = boxes(b, 0, b.length), moov = top.find((x) => x.type === 'moov'), ftyp = top.find((x) => x.type === 'ftyp');
  if (!top.some((x) => x.type === 'moof')) return b;
  const tracks = readTracks(b, moov, top);

  // half a second of each track in turn, so that sound and picture arrive together
  const chunks = [];
  for (const track of tracks) for (const s of track.samples) {
    const slot = Math.floor((s.time / track.scale) * 2), last = chunks.at(-1);
    if (last?.track === track && last.slot === slot) last.samples.push(s); else chunks.push({ track, slot, samples: [s] });
  }
  chunks.sort((x, y) => x.slot - y.slot || tracks.indexOf(x.track) - tracks.indexOf(y.track));

  const rebuild = (x, track) => {
    if (x.type === 'mdhd') { const o = Buffer.from(b.subarray(x.at, x.end)), l = track.samples.at(-1); o.writeBigUInt64BE(BigInt(l.time + l.length), 32); return o; }
    if (x.type === 'stbl') {
      const stsd = inside(b, x).find((t) => t.type === 'stsd'), own = chunks.filter((c) => c.track === track), zero = u32([0]);
      const lengths = runs(track.samples.map((s) => s.length)), keys = track.samples.flatMap((s, i) => (s.key ? [i + 1] : []));
      const perChunk = own.map((c, i) => [i + 1, c.samples.length, 1]).filter((e, i, all) => !i || e[1] !== all[i - 1][1]);
      return box('stbl', b.subarray(stsd.at, stsd.end), box('stts', zero, u32([lengths.length, ...lengths.flat()])),
        ...(track.video ? [box('stss', zero, u32([keys.length, ...keys]))] : []),
        box('stsc', zero, u32([perChunk.length, ...perChunk.flat()])), box('stsz', zero, u32([0, track.samples.length, ...track.samples.map((s) => s.size)])),
        box('stco', zero, u32([own.length, ...own.map((c) => c.at ?? 0)])));
    }
    return ['trak', 'mdia', 'minf'].includes(x.type) ? box(x.type, ...inside(b, x).map((y) => rebuild(y, track))) : b.subarray(x.at, x.end);
  };
  const index = () => box('moov', ...inside(b, moov).filter((x) => x.type !== 'mvex').map((x) => rebuild(x, tracks.find((t) => t.trak.at === x.at))));

  // the index has the same size whatever positions it holds, so it is built once to measure and once for real
  let at = ftyp.end - ftyp.at + index().length + 8;
  for (const c of chunks) { c.at = at; at += c.samples.reduce((n, s) => n + s.size, 0); }
  return Buffer.concat([b.subarray(ftyp.at, ftyp.end), index(), box('mdat', ...chunks.flatMap((c) => c.samples.map((s) => b.subarray(s.at, s.at + s.size))))]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) for (const f of process.argv.slice(2)) {
  const before = fs.readFileSync(f), after = flatten(before);
  if (after !== before) fs.writeFileSync(f, after);
  console.log(f, after === before ? 'already done' : `${before.length} -> ${after.length} bytes`);
}
