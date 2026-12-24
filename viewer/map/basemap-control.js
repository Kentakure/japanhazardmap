// public/viewer/basemap-control.js

export class BasemapSwitcherControl {
  constructor(basemaps, initialId, onChange) {
    this.basemaps = basemaps;
    this.currentId = initialId;
    this.onChange = onChange;
  }

  onAdd() {
    this.container = document.createElement('div');
    this.container.className = 'maplibregl-ctrl maplibregl-ctrl-group';
    this.container.style.padding = '4px';
    this.container.style.background = '#ffffff';

    const select = document.createElement('select');

    select.id = 'basemap-switcher-select';
    select.name = 'basemap';

    select.ariaLabel = '背景地図の切り替え';
    select.style.fontSize = '12px';
    select.style.padding = '3px 6px';
    select.style.border = '1px solid #ccc';
    select.style.borderRadius = '3px';
    select.style.cursor = 'pointer';
    select.style.background = '#fff';

    for (const bm of Object.values(this.basemaps)) {
      const option = document.createElement('option');
      option.value = bm.id;
      option.textContent = bm.label;
      if (bm.id === this.currentId) {
        option.selected = true;
      }
      select.appendChild(option);
    }

    select.addEventListener('change', (e) => {
      this.currentId = e.target.value;
      this.onChange(this.currentId);
    });

    this.container.appendChild(select);
    return this.container;
  }

  onRemove() {
    this.container?.remove();
  }
}
