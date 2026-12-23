// public/viewer/portal-app.js

import { ViewerMap } from './map/map.js';
import { CitizenPanelController } from './citizen/citizen-ui-panels.js';

async function init() {
  new CitizenPanelController();
  const viewerMap = new ViewerMap('map');
  await viewerMap.initialize();
}

init();
