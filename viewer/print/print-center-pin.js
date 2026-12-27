// public/viewer/print/print-center-pin.js

/**
 * U+1F4CD（丸頭の赤い押しピン）を指定座標 (tipX, tipY) に針の先端が接地するようベクター描画する
 */
export function drawRoundPushpinU1F4CD(ctx, tipX, tipY, pinHeight) {
  if (!Number.isFinite(tipX) || !Number.isFinite(tipY) || pinHeight <= 0) return;

  ctx.save();

  const headRadius = pinHeight * 0.25;
  const tiltRad = (-22 * Math.PI) / 180; // U+1F4CD らしい少し斜めに刺さった角度
  const stemLen = pinHeight - headRadius;

  const headCenterX = tipX - Math.sin(tiltRad) * stemLen;
  const headCenterY = tipY - Math.cos(tiltRad) * stemLen;

  // 1. 針の先端の接地影（浸水色を隠さないよう極薄の小さな楕円）
  ctx.beginPath();
  ctx.ellipse(tipX, tipY, headRadius * 0.42, headRadius * 0.16, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.fill();

  // 2. 金属針（濃いハザード色の上でも埋もれないよう白フチ付きテーパー針）
  const perpX = Math.cos(tiltRad);
  const perpY = -Math.sin(tiltRad);
  const needleBaseHalfW = Math.max(1.2, pinHeight * 0.045);

  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(headCenterX - perpX * needleBaseHalfW, headCenterY - perpY * needleBaseHalfW);
  ctx.lineTo(headCenterX + perpX * needleBaseHalfW, headCenterY + perpY * needleBaseHalfW);
  ctx.closePath();

  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(1.6, pinHeight * 0.045);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.stroke();

  const needleGrad = ctx.createLinearGradient(
    headCenterX - perpX * needleBaseHalfW,
    headCenterY,
    headCenterX + perpX * needleBaseHalfW,
    headCenterY,
  );
  needleGrad.addColorStop(0, '#cbd5e1');
  needleGrad.addColorStop(0.5, '#64748b');
  needleGrad.addColorStop(1, '#334155');
  ctx.fillStyle = needleGrad;
  ctx.fill();

  // 3. 丸い赤頭（球体グラデーション＋白外枠）
  const headGrad = ctx.createRadialGradient(
    headCenterX - headRadius * 0.32,
    headCenterY - headRadius * 0.32,
    headRadius * 0.1,
    headCenterX,
    headCenterY,
    headRadius,
  );
  headGrad.addColorStop(0, '#ff8598');
  headGrad.addColorStop(0.45, '#e11d48');
  headGrad.addColorStop(1, '#881337');

  ctx.beginPath();
  ctx.arc(headCenterX, headCenterY, headRadius, 0, Math.PI * 2);
  ctx.fillStyle = headGrad;
  ctx.fill();

  ctx.lineWidth = Math.max(1.5, pinHeight * 0.04);
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  // 4. 球体の光沢ハイライト
  ctx.beginPath();
  ctx.arc(
    headCenterX - headRadius * 0.32,
    headCenterY - headRadius * 0.32,
    headRadius * 0.24,
    0,
    Math.PI * 2,
  );
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fill();

  ctx.restore();
}

/**
 * 出力地図の正中央 (outW/2, outH/2) に中心押しピンを描画する
 */
export function drawCenterPushpinOverlay(ctx, outW, outH) {
  const refDim = Math.max(outW, outH);
  const pinHeight = Math.max(46, Math.round(refDim * 0.036));
  drawRoundPushpinU1F4CD(ctx, outW / 2, outH / 2, pinHeight);
}

/**
 * 赤枠（#print-frame）の中央にプレビュー用の薄い U+1F4CD オーバーレイを生成する
 */
export function createFrameCenterPinPreviewElement() {
  const wrap = document.createElement('div');
  wrap.id = 'print-frame-center-pin';
  wrap.className = 'print-frame-center-pin';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = `
    <svg viewBox="0 0 64 64" width="38" height="38">
      <ellipse cx="32" cy="58" rx="6" ry="2.2" fill="rgba(15,23,42,0.35)" />
      <polygon points="32,58 24.5,24 29.5,22" fill="#64748b" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round" />
      <circle cx="24" cy="18" r="12" fill="#e11d48" stroke="#ffffff" stroke-width="2.4" />
      <circle cx="20.2" cy="14.2" r="3" fill="rgba(255,255,255,0.75)" />
    </svg>
  `;
  return wrap;
}
