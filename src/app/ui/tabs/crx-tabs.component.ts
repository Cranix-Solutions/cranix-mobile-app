import { ChangeDetectionStrategy, Component, Input, OnChanges, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { PlatformService } from '../platform.service';
import { CrxTab } from './crx-tab.model';
import { TabNavService } from './tab-nav.service';

/**
 * Responsive section navigation.
 *
 * Desktop: the tabs are published to the sidenav (as a submenu under the active
 * section) and only the routed content is rendered.
 * Mobile: Ionic ion-tabs, preserving the existing bottom tab bar.
 */
@Component({
  standalone: false,
  selector: 'crx-tabs',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    @if (platform.isMobile()) {
      <crx-tabs-mobile [tabs]="visibleTabs"></crx-tabs-mobile>
    } @else {
      <crx-tabs-desktop></crx-tabs-desktop>
    }
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      min-height: 0;
    }
  `],
})
export class CrxTabsComponent implements OnInit, OnChanges, OnDestroy {
  @Input({ required: true }) tabs: CrxTab[] = [];
  /** Optional explicit base URL of the section. Derived from the router when omitted. */
  @Input() baseUrl: string;

  constructor(
    public platform: PlatformService,
    private tabNav: TabNavService,
    private router: Router,
  ) {}

  get visibleTabs(): CrxTab[] {
    return (this.tabs || []).filter(tab => tab.enabled !== false);
  }

  ngOnInit(): void {
    this.register();
  }

  ngOnChanges(): void {
    this.register();
  }

  ngOnDestroy(): void {
    this.tabNav.clear();
  }

  private register(): void {
    this.tabNav.register(this.resolveBaseUrl(), this.visibleTabs);
  }

  /** Section base URL: the current URL with the child tab segment removed. */
  private resolveBaseUrl(): string {
    if (this.baseUrl) {
      return this.baseUrl;
    }
    const url = this.router.url.split('?')[0].split('#')[0].replace(/\/$/, '');
    const segments = url.split('/');
    const last = segments[segments.length - 1];
    if (this.tabs && this.tabs.some(tab => tab.route === last)) {
      return segments.slice(0, -1).join('/');
    }
    return url;
  }
}
