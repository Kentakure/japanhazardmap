// public/viewer/citizen/citizen-popup-layout.js

export function getFrameBoundaryRect(map) {
  const frameEl = document.getElementById('print-frame');
  if (frameEl) {
    const r = frameEl.getBoundingClientRect();
    if (r.width > 40 && r.height > 40) {
      return {
        left: r.left,
        right: r.right,
        top: r.top,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
      };
    }
  }
  const c = map.getContainer().getBoundingClientRect();
  return {
    left: c.left,
    right: c.right,
    top: c.top,
    bottom: c.bottom,
    width: c.width,
    height: c.height,
  };
}

export function resolveBestPopupAnchor(map, lngLat) {
  const pt = map.project(lngLat);
  const cRect = map.getContainer().getBoundingClientRect();
  const px = cRect.left + pt.x;
  const py = cRect.top + pt.y;
  const bounds = getFrameBoundaryRect(map);

  const spaceLeft = px - bounds.left;
  const spaceRight = bounds.right - px;
  const spaceTop = py - bounds.top;
  const spaceBottom = bounds.bottom - py;

  const vSide = spaceTop >= spaceBottom ? 'bottom' : 'top';
  const horizDiff = spaceRight - spaceLeft;
  if (Math.abs(horizDiff) < bounds.width * 0.18) {
    return vSide;
  }
  return horizDiff > 0 ? `${vSide}-left` : `${vSide}-right`;
}

export function syncResponsivePopupBounds(popupEl, map) {
  const contentEl = popupEl?.querySelector('.maplibregl-popup-content');
  if (!contentEl) return;

  const bounds = getFrameBoundaryRect(map);
  const maxAllowedW = Math.max(170, Math.floor(bounds.width - 14));
  const maxAllowedH = Math.max(140, Math.floor(bounds.height * 0.56));

  contentEl.style.maxWidth = `${maxAllowedW}px`;
  contentEl.style.maxHeight = `${maxAllowedH}px`;
  contentEl.style.boxSizing = 'border-box';

  popupEl.style.marginLeft = '0px';
  popupEl.style.marginTop = '0px';

  const popRect = popupEl.getBoundingClientRect();
  const pad = 6;
  let shiftX = 0;
  let shiftY = 0;

  if (popRect.left < bounds.left + pad) {
    shiftX = bounds.left + pad - popRect.left;
  } else if (popRect.right > bounds.right - pad) {
    shiftX = bounds.right - pad - popRect.right;
  }

  if (popRect.top < bounds.top + pad) {
    shiftY = bounds.top + pad - popRect.top;
  } else if (popRect.bottom > bounds.bottom - pad) {
    shiftY = bounds.bottom - pad - popRect.bottom;
  }

  if (shiftX !== 0) popupEl.style.marginLeft = `${Math.round(shiftX)}px`;
  if (shiftY !== 0) popupEl.style.marginTop = `${Math.round(shiftY)}px`;
}

export function enablePopupTouchScrollAndMapPan(popupEl, map) {
  const contentEl = popupEl.querySelector('.maplibregl-popup-content');
  if (!contentEl) return;

  let startX = 0;
  let startY = 0;

  contentEl.addEventListener(
    'touchstart',
    (ev) => {
      if (ev.touches.length === 1) {
        startX = ev.touches[0].clientX;
        startY = ev.touches[0].clientY;
      }
    },
    { passive: true },
  );

  contentEl.addEventListener(
    'touchmove',
    (ev) => {
      if (ev.touches.length !== 1) return;
      const curX = ev.touches[0].clientX;
      const curY = ev.touches[0].clientY;
      const canScrollY = contentEl.scrollHeight > contentEl.clientHeight;
      const canScrollX = contentEl.scrollWidth > contentEl.clientWidth;

      if (canScrollY || canScrollX) {
        ev.stopPropagation();
      } else {
        const dx = curX - startX;
        const dy = curY - startY;
        startX = curX;
        startY = curY;
        map.panBy([-dx, -dy], { animate: false });
      }
    },
    { passive: true },
  );
}
