// public/viewer/citizen-ui-panels.js

import { injectDrawerHeaderButtons, renderTopbarWorkspaceLinks } from './citizen-ui-actions.js';

export class CitizenPanelController {
  constructor() {
    this.topbar = document.getElementById('topbar');
    this.btnTopbarClose = document.getElementById('btn-topbar-close');
    this.btnTopbarOpen = document.getElementById('btn-topbar-open');

    this.drawer = document.getElementById('layer-drawer');
    this.btnDrawerOpen = document.getElementById('btn-drawer-open');
    this.btnDrawerClose = document.getElementById('btn-drawer-close');

    this._initTopbar();
    this._initDrawer();
    renderTopbarWorkspaceLinks(this.topbar);
  }

  _initTopbar() {
    if (this.btnTopbarClose) {
      this.btnTopbarClose.addEventListener('click', () => this.collapseTopbar());
    }
    if (this.btnTopbarOpen) {
      this.btnTopbarOpen.addEventListener('click', () => this.expandTopbar());
    }
  }

  collapseTopbar() {
    if (this.topbar) this.topbar.classList.add('collapsed');
    if (this.btnTopbarOpen) this.btnTopbarOpen.classList.remove('hidden');
  }

  expandTopbar() {
    if (this.topbar) this.topbar.classList.remove('collapsed');
    if (this.btnTopbarOpen) this.btnTopbarOpen.classList.add('hidden');
  }

  _initDrawer() {
    if (this.btnDrawerClose) {
      this.btnDrawerClose.addEventListener('click', () => this.collapseDrawer());
    }
    if (this.btnDrawerOpen) {
      this.btnDrawerOpen.addEventListener('click', () => this.expandDrawer());
    }

    if (!this.drawer) return;

    injectDrawerHeaderButtons(this.drawer, this.btnDrawerClose);

    let touchStartX = 0;
    let touchStartY = 0;
    this.drawer.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches && e.touches.length > 0) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }
      },
      { passive: true },
    );
    this.drawer.addEventListener(
      'touchend',
      (e) => {
        if (e.changedTouches && e.changedTouches.length > 0) {
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dy = e.changedTouches[0].clientY - touchStartY;
          if (dx < -50 && Math.abs(dx) > Math.abs(dy)) {
            this.collapseDrawer();
          }
        }
      },
      { passive: true },
    );
  }

  collapseDrawer() {
    if (this.drawer) this.drawer.classList.add('collapsed');
    if (this.btnDrawerOpen) this.btnDrawerOpen.classList.remove('hidden');
  }

  expandDrawer() {
    if (this.drawer) this.drawer.classList.remove('collapsed');
    if (this.btnDrawerOpen) this.btnDrawerOpen.classList.add('hidden');
  }
}
