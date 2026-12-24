// public/viewer/print/print-layers-search.js

import {
  DEMO_LOCATION,
  requestCurrentPositionWithDemoFallback,
  createCircleGeoJSON,
  getCircleBBox,
} from '../citizen/citizen-geo.js';
import { getPrintFramePadding, getPrintFrameBBox } from './print-frame-geo.js';

export function bindPrintLayerSearchEvents(controller) {
  if (controller.ui?.btnNearby) {
    controller.ui.btnNearby.addEventListener('click', () => {
      controller.ui.setNearbyLoading(true);
      controller.ui.expandDrawer();

      requestCurrentPositionWithDemoFallback({
        onFallbackNotice: (msg) => {
          controller.statusEl.textContent = `ℹ️ ${msg}`;
        },
        onResolved: async ({ lat, lng: lon, isDemo }) => {
          try {
            const circleGeoJSON = createCircleGeoJSON(lon, lat, 500);
            const circleBBox = getCircleBBox(circleGeoJSON);
            controller.requestedDatasets = ['ALL'];

            controller.map.flyTo({
              center: [lon, lat],
              zoom: 15,
              padding: getPrintFramePadding(controller.map, controller.frameEl),
            });
            await controller._loadLayersForBBox(circleBBox, () =>
              isDemo
                ? `${DEMO_LOCATION.name}（半径500m）のレイヤー`
                : '現在地周辺（半径500m）のレイヤー',
            );
            if (isDemo) {
              controller.statusEl.textContent = `ℹ️ 位置情報が未許可のため、デモ地点（${DEMO_LOCATION.name}）の周辺レイヤーを表示しています。`;
            }
          } catch (err) {
            controller.statusEl.textContent = `現在地周辺のレイヤー検索エラー: ${err.message}`;
          } finally {
            controller.ui.setNearbyLoading(false);
          }
        },
      });
    });
  }

  if (controller.btnLoadCenter) {
    controller.btnLoadCenter.addEventListener('click', async () => {
      controller.btnLoadCenter.disabled = true;
      controller.btnLoadCenter.textContent = '赤枠内のレイヤーを検索中...';

      try {
        controller.requestedDatasets = ['ALL'];
        const frameBBox = getPrintFrameBBox(controller.map, controller.frameEl);
        await controller._loadLayersForBBox(frameBBox, (matchedMunis) => {
          const muniNames = matchedMunis
            .slice(0, 3)
            .map(({ info }) => info.fullName)
            .filter(Boolean)
            .join('・');
          const suffix = matchedMunis.length > 3 ? ` ほか${matchedMunis.length - 3}自治体` : '';
          return muniNames ? `赤枠周辺 (${muniNames}${suffix})` : '広域・共通レイヤー一覧';
        });
      } catch (err) {
        controller.statusEl.textContent = `レイヤー検索エラー: ${err.message}`;
      } finally {
        controller.btnLoadCenter.disabled = false;
        controller.btnLoadCenter.textContent = '赤枠内の地域のレイヤーを検索';
      }
    });
  }
}
