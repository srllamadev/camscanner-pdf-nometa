import { PageSizes, PDFDocument } from 'pdf-lib';
import { ScanError } from './i18n.ts';

export async function buildPdf(images: readonly Blob[]): Promise<Blob> {
  if (images.length === 0) throw new ScanError('noPages');
  const pdf = await PDFDocument.create({ updateMetadata: false });
  const [a4Width, a4Height] = PageSizes.A4;
  const margin = 18;

  for (const image of images) {
    const embedded = await pdf.embedJpg(await image.arrayBuffer());
    const landscape = embedded.width > embedded.height;
    const width = landscape ? a4Height : a4Width;
    const height = landscape ? a4Width : a4Height;
    const page = pdf.addPage([width, height]);
    const scaled = embedded.scaleToFit(width - margin * 2, height - margin * 2);
    page.drawImage(embedded, { ...scaled, x: (width - scaled.width) / 2, y: (height - scaled.height) / 2 });
  }

  const bytes = await pdf.save();
  const view = bytes.buffer instanceof ArrayBuffer
    ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    : new Uint8Array(bytes);
  return new Blob([view], { type: 'application/pdf' });
}
