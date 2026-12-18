import assert from 'node:assert/strict';
import test from 'node:test';
import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';
import { cleanJpeg } from '../src/jpeg.ts';
import { buildPdf } from '../src/pdf.ts';

// An 8 × 12 solid-color JPEG produced by Pillow.
const jpeg = Buffer.from(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAMAAgDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAT/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAABAb/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCQAZHP/9k=',
  'base64',
);

function segment(marker, content) {
  const payload = Buffer.from(content);
  const header = Buffer.from([0xff, marker, 0, 0]);
  header.writeUInt16BE(payload.length + 2, 2);
  return Buffer.concat([header, payload]);
}

test('removes metadata blocks and bytes after the end of the image', async () => {
  const source = Buffer.concat([
    jpeg.subarray(0, 2),
    segment(0xe1, 'Exif\0\0GPS'),
    segment(0xe1, 'http://ns.adobe.com/xap/1.0/\0author'),
    segment(0xed, 'Photoshop 3.0\0IPTC'),
    jpeg.subarray(2, -2),
    segment(0xfe, 'personal comment after the scan'),
    jpeg.subarray(-2),
    Buffer.from('trailing text'),
  ]);
  const sanitized = await cleanJpeg(source).arrayBuffer();
  // Compare the coding bytes directly, omitting the initial JFIF header.
  assert.deepEqual(Buffer.from(sanitized), Buffer.concat([jpeg.subarray(0, 2), jpeg.subarray(20)]));
  assert.throws(() => cleanJpeg(source.subarray(0, source.length - 24)), { code: 'invalidJpeg' });
});

test('multipage PDF omits document and image metadata and embeds only the clean JPEG', async () => {
  const image = cleanJpeg(jpeg);
  const pdfBlob = await buildPdf([image, image]);
  const pdf = await PDFDocument.load(await pdfBlob.arrayBuffer(), { updateMetadata: false });
  assert.equal(pdf.getPageCount(), 2);
  assert.equal(pdf.context.trailerInfo.Info, undefined);
  assert.equal(pdf.catalog.has(PDFName.of('Metadata')), false);
  assert.equal(pdf.catalog.has(PDFName.of('Names')), false);

  const images = pdf.context.enumerateIndirectObjects().map(([, object]) => object).filter(
    (object) => object instanceof PDFRawStream && object.dict.get(PDFName.of('Subtype')) === PDFName.of('Image'),
  );
  assert.equal(images.length, 2);
  for (const stream of images) {
    assert.equal(stream.dict.has(PDFName.of('Metadata')), false);
    assert.deepEqual(stream.getContents(), new Uint8Array(await image.arrayBuffer()));
  }
});
