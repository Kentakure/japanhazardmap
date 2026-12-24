// public/viewer/print/qr-encoder.js
// Standard ISO/IEC 18004 QR Code matrix generator backed by qrcode-generator (MIT)

import { loadQrCodeLib } from '../vendor/qrcode.mjs';

export async function generateQrMatrix(text) {
  const payload = String(text ?? '');
  if (!payload) return null;

  try {
    const qrcode = await loadQrCodeLib();
    // TypeNumber = 0 (自動最適バージョン選択), ErrorCorrectionLevel = 'M'
    const qr = qrcode(0, 'M');
    qr.addData(payload, 'Byte');
    qr.make();

    const count = qr.getModuleCount();
    const grid = Array.from({ length: count }, (_, r) => {
      const row = new Int8Array(count);
      for (let c = 0; c < count; c++) {
        row[c] = qr.isDark(r, c) ? 1 : 0;
      }
      return row;
    });
    return grid;
  } catch (err) {
    console.error('[qr-encoder] QR generation failed:', err);
    return null;
  }
}

export function drawQrMatrixOnCanvas(ctx, matrix, x, y, drawSize) {
  if (!matrix || matrix.length === 0) return;
  const count = matrix.length;
  const cell = drawSize / count;
  ctx.fillStyle = '#0f172a';
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (matrix[r][c]) {
        ctx.fillRect(
          Math.floor(x + c * cell),
          Math.floor(y + r * cell),
          Math.ceil(cell),
          Math.ceil(cell),
        );
      }
    }
  }
}
