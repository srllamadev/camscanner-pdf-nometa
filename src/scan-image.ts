import { cleanJpeg } from './jpeg.ts';

export const MAX_INPUT_BYTES = 24 * 1024 * 1024;
const MAX_EDGE = 2600;

export interface Point { x: number; y: number }
export type Corners = [Point, Point, Point, Point];

export function fullCorners(): Corners {
  return [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
}

export function validCorners(points: Corners) {
  return points.every((point, index) => {
    const next = points[(index + 1) % 4];
    const after = points[(index + 2) % 4];
    const cross = (next.x - point.x) * (after.y - next.y) - (next.y - point.y) * (after.x - next.x);
    return point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1 && cross > 0.002;
  });
}

function resizeCanvas(canvas: HTMLCanvasElement, width: number, height: number) {
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Este navegador no pudo preparar la edición de imágenes.');
  return context;
}

export function releaseCanvas(canvas: HTMLCanvasElement) {
  canvas.width = 1;
  canvas.height = 1;
}

export function drawSource(canvas: HTMLCanvasElement, source: CanvasImageSource, width: number, height: number) {
  if (width < 1 || height < 1) throw new Error('La imagen está vacía.');
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  const context = resizeCanvas(canvas, width * scale, height * scale);
  context.imageSmoothingQuality = 'high';
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
}

export async function decodePhoto(file: Blob) {
  if (file.size > MAX_INPUT_BYTES) throw new Error('La imagen supera el límite de 24 MiB.');
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('No se pudo abrir la imagen. Prueba con JPG, PNG o WebP.');
  }
}

export function rotatePhoto(canvas: HTMLCanvasElement) {
  const rotated = document.createElement('canvas');
  try {
    const context = resizeCanvas(rotated, canvas.height, canvas.width);
    context.translate(rotated.width, 0);
    context.rotate(Math.PI / 2);
    context.drawImage(canvas, 0, 0);
    resizeCanvas(canvas, rotated.width, rotated.height).drawImage(rotated, 0, 0);
  } finally {
    releaseCanvas(rotated);
  }
}

async function encodeJpeg(canvas: HTMLCanvasElement, quality: number) {
  const encoded = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
  if (!encoded) throw new Error('No se pudo preparar la imagen.');
  return cleanJpeg(new Uint8Array(await encoded.arrayBuffer()));
}

export async function preparePage(canvas: HTMLCanvasElement, corners: Corners, signal: AbortSignal) {
  const page = document.createElement('canvas');
  const thumbnail = document.createElement('canvas');
  try {
    await cropPerspective(canvas, corners, page, signal);
    signal.throwIfAborted();
    const scale = Math.min(1, 160 / Math.max(page.width, page.height));
    resizeCanvas(thumbnail, page.width * scale, page.height * scale)
      .drawImage(page, 0, 0, thumbnail.width, thumbnail.height);
    const image = await encodeJpeg(page, 0.88);
    signal.throwIfAborted();
    return { image, thumbnail: await encodeJpeg(thumbnail, 0.79) };
  } finally {
    releaseCanvas(page);
    releaseCanvas(thumbnail);
  }
}

async function cropPerspective(source: HTMLCanvasElement, corners: Corners, target: HTMLCanvasElement, signal: AbortSignal) {
  const width = source.width;
  const height = source.height;
  const full = fullCorners();
  if (corners.every((point, index) => point.x === full[index].x && point.y === full[index].y)) {
    resizeCanvas(target, width, height).drawImage(source, 0, 0);
    return;
  }

  const [tl, tr, br, bl] = corners;
  const distance = (a: Point, b: Point) => Math.hypot((a.x - b.x) * width, (a.y - b.y) * height);
  const outWidth = (distance(tl, tr) + distance(bl, br)) / 2;
  const outHeight = (distance(tl, bl) + distance(tr, br)) / 2;
  const scale = Math.min(1, MAX_EDGE / Math.max(outWidth, outHeight));
  const context = resizeCanvas(target, outWidth * scale, outHeight * scale);
  const srcContext = source.getContext('2d');
  if (!srcContext) throw new Error('No se pudo leer la imagen.');
  const input = srcContext.getImageData(0, 0, width, height).data;
  const output = context.createImageData(target.width, target.height);

  // Inverse projective mapping from the rectangular output back to the selected quadrilateral.
  const dx1 = tr.x - br.x;
  const dx2 = bl.x - br.x;
  const dx3 = tl.x - tr.x + br.x - bl.x;
  const dy1 = tr.y - br.y;
  const dy2 = bl.y - br.y;
  const dy3 = tl.y - tr.y + br.y - bl.y;
  const determinant = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / determinant;
  const h = (dx1 * dy3 - dx3 * dy1) / determinant;
  const a = tr.x - tl.x + g * tr.x;
  const b = bl.x - tl.x + h * bl.x;
  const d = tr.y - tl.y + g * tr.y;
  const e = bl.y - tl.y + h * bl.y;

  const clampPixel = (value: number, size: number) => Math.max(0, Math.min(size - 1, value * size - 0.5));
  let index = 0;
  for (let y = 0; y < target.height; y++) {
    if (y % 96 === 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      signal.throwIfAborted();
    }
    const v = (y + 0.5) / target.height;
    for (let x = 0; x < target.width; x++) {
      const u = (x + 0.5) / target.width;
      const weight = g * u + h * v + 1;
      const sx = clampPixel((a * u + b * v + tl.x) / weight, width);
      const sy = clampPixel((d * u + e * v + tl.y) / weight, height);
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      const top = (y0 * width + x0) * 4;
      const bottom = (Math.min(y0 + 1, height - 1) * width + x0) * 4;
      const step = x0 < width - 1 ? 4 : 0;
      const fx = sx - x0;
      const fy = sy - y0;
      for (let channel = 0; channel < 3; channel++) {
        const upper = input[top + channel] * (1 - fx) + input[top + step + channel] * fx;
        const lower = input[bottom + channel] * (1 - fx) + input[bottom + step + channel] * fx;
        output.data[index++] = upper * (1 - fy) + lower * fy;
      }
      output.data[index++] = 255;
    }
  }
  context.putImageData(output, 0, 0);
}
