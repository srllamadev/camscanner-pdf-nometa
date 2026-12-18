import { ScanError } from './i18n.ts';

const codingMarkers = new Set([0xc0, 0xc1, 0xc2, 0xc4, 0xda, 0xdb, 0xdd]);

export function cleanJpeg(bytes: Uint8Array<ArrayBuffer>): Blob {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new ScanError('invalidJpeg');

  const parts: BlobPart[] = [bytes.subarray(0, 2)];
  let offset = 2;
  let hasScan = false;
  while (offset < bytes.length) {
    const start = offset;
    if (bytes[offset++] !== 0xff) throw new ScanError('invalidJpeg');
    while (bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];

    if (marker === 0xd9 && hasScan) {
      parts.push(bytes.subarray(start, offset));
      return new Blob(parts, { type: 'image/jpeg' });
    }

    const length = bytes[offset] * 256 + bytes[offset + 1];
    const end = offset + length;
    if (!Number.isFinite(end) || length < 2 || end > bytes.length) throw new ScanError('invalidJpeg');

    // APP segments and comments are never copied. Keep only JPEG coding data.
    offset = end;
    if ((marker >= 0xe0 && marker <= 0xef) || marker === 0xfe) continue;
    if (!codingMarkers.has(marker)) throw new ScanError('invalidJpeg');

    if (marker === 0xda) {
      hasScan = true;
      // Skip the entropy-coded data up to the next actual marker.
      while (offset < bytes.length) {
        if (bytes[offset++] !== 0xff) continue;
        const markerStart = offset - 1;
        while (bytes[offset] === 0xff) offset++;
        const next = bytes[offset];
        if (next === 0 || (next >= 0xd0 && next <= 0xd7)) {
          offset++;
          continue;
        }
        offset = markerStart;
        break;
      }
    }
    parts.push(bytes.subarray(start, offset));
  }
  throw new ScanError('invalidJpeg');
}
