/**
 * Browser text recognition with Tesseract.js (WebAssembly). The engine and
 * English model (~4 MB) download on first use and are cached by the browser.
 */
import { createWorker, type Worker } from 'tesseract.js';

let worker: Promise<Worker> | null = null;

function getWorker(): Promise<Worker> {
  if (!worker) {
    worker = createWorker('eng').catch((e) => {
      worker = null;
      throw e;
    });
  }
  return worker;
}

/** Scale the photo to a size Tesseract reads well, in grayscale with extra contrast. */
async function prepare(uri: string): Promise<HTMLCanvasElement | string> {
  try {
    const img = new Image();
    img.src = uri;
    await img.decode();
    const target = 2000;
    const k = Math.min(1, target / Math.max(img.naturalWidth, img.naturalHeight)) || 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * k);
    canvas.height = Math.round(img.naturalHeight * k);
    const ctx = canvas.getContext('2d');
    if (!ctx) return uri;
    ctx.filter = 'grayscale(1) contrast(1.4)';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } catch {
    return uri;
  }
}

export async function recognizeText(imageUri: string): Promise<string> {
  const w = await getWorker();
  const { data } = await w.recognize(await prepare(imageUri));
  return data.text;
}
