import { Injectable, signal } from '@angular/core';

import { CrxTab } from './crx-tab.model';

/** A set of tabs belonging to a section, published to the desktop sidenav. */
export interface CrxTabGroup {
  /** Absolute base URL of the section (e.g. "/pages/cranix/users"). */
  baseUrl: string;
  /** The tabs of the section, in display order. */
  tabs: CrxTab[];
}

/**
 * Publishes the tabs of the currently active section so the desktop sidenav
 * can render them as a submenu. Mobile uses its own bottom tab bar and does
 * not read this service.
 */
@Injectable({
  providedIn: 'root'
})
export class TabNavService {
  private readonly group = signal<CrxTabGroup | null>(null);
  readonly tabs = this.group.asReadonly();

  register(baseUrl: string, tabs: CrxTab[]): void {
    this.group.set({ baseUrl, tabs: tabs || [] });
  }

  clear(): void {
    this.group.set(null);
  }
}
