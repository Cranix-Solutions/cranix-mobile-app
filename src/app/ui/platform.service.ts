import { Injectable, signal } from '@angular/core';

/**
 * Central place for responsive/device decisions.
 *
 * Desktop code must use the Angular Material UI. The Ionic mobile UI is only
 * rendered when {@link isMobile} is true. Keeping this decision in one service
 * makes the boundary between the two UIs explicit and testable.
 */
@Injectable({
  providedIn: 'root'
})
export class PlatformService {
  static readonly minLgWidth = 769;
  static readonly minLgHeight = 600;

  private readonly mobileState = signal(this.computeIsMobile());

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', () => this.mobileState.set(this.computeIsMobile()));
      const standalone = window.matchMedia('(display-mode: standalone)');
      if (standalone.addEventListener) {
        standalone.addEventListener('change', () => this.mobileState.set(this.computeIsMobile()));
      }
    }
  }

  /** True when the mobile/Ionic UI has to be used. */
  isMobile(): boolean {
    return this.mobileState();
  }

  isPWA(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    const isIOSStandalone = (window.navigator as any).standalone === true;
    return isStandalone || isIOSStandalone;
  }

  private computeIsMobile(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    return this.isPWA()
      || window.innerWidth < PlatformService.minLgWidth
      || window.innerHeight < PlatformService.minLgHeight;
  }
}
