// public/viewer/print/print-pdf.js

export function isAppleTouchDevice() {
  if (typeof navigator === 'undefined') return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

export function triggerDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener noreferrer';

  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 120000);
}

/**
 * JPEG バイト列から用紙実寸(mm -> pt)の単一ページ PDF を外部ライブラリなしで生成する
 */
export function buildSinglePagePdfFromJpeg(
  jpegBytes,
  imgWidthPx,
  imgHeightPx,
  paperWMm,
  paperHMm,
  title = 'JapanHazardMap',
) {
  const mmToPt = 72 / 25.4;
  const pageW = (paperWMm * mmToPt).toFixed(2);
  const pageH = (paperHMm * mmToPt).toFixed(2);
  const safeTitle = String(title || 'JapanHazardMap').replace(/[()\\]/g, '_');

  const encoder = new TextEncoder();
  const chunks = [];
  let byteOffset = 0;
  const offsets = [];

  const pushStr = (str) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    byteOffset += bytes.length;
  };
  const pushBytes = (bytes) => {
    chunks.push(bytes);
    byteOffset += bytes.length;
  };
  const beginObj = (num) => {
    offsets[num] = byteOffset;
    pushStr(`${num} 0 obj\n`);
  };

  pushStr('%PDF-1.4\n');

  beginObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  beginObj(2);
  pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  beginObj(3);
  pushStr(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`,
  );

  beginObj(4);
  pushStr(
    `<< /Type /XObject /Subtype /Image /Width ${imgWidthPx} /Height ${imgHeightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`,
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  const contentBytes = encoder.encode(contentStream);
  beginObj(5);
  pushStr(`<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushStr('endstream\nendobj\n');

  beginObj(6);
  pushStr(`<< /Title (${safeTitle}) /Producer (Japan Hazard Map) >>\nendobj\n`);

  const xrefStart = byteOffset;
  pushStr(`xref\n0 7\n0000000000 65535 f \n`);
  for (let i = 1; i <= 6; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

  return new Blob(chunks, { type: 'application/pdf' });
}
