import { ChangeDetectionStrategy, Component, ViewChild, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { MatSidenav } from '@angular/material/sidenav';

import { AuthenticationService } from 'src/app/services/auth.service';
import { TabNavService, CrxTabGroup } from 'src/app/ui/tabs/tab-nav.service';
import { ShellService } from './shell.service';

/**
 * Desktop application shell: Material sidenav + routed content.
 *
 * The tabs of the active section are rendered as an always-expanded submenu
 * under the matching top-level entry (see TabNavService).
 */
@Component({
  standalone: false,
  selector: 'crx-desktop-shell',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './desktop-shell.component.html',
  styleUrls: ['./desktop-shell.component.scss'],
})
export class DesktopShellComponent {
  @ViewChild('sidenav') sidenav: MatSidenav;

  private readonly currentUrl = signal('');

  constructor(
    public authService: AuthenticationService,
    private shellService: ShellService,
    private tabNav: TabNavService,
    private router: Router,
  ) {
    this.currentUrl.set(this.router.url);
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntilDestroyed(),
    ).subscribe(() => this.currentUrl.set(this.router.url));
  }

  get tabGroup(): CrxTabGroup | null {
    return this.tabNav.tabs();
  }

  /**
   * URL of the top-level menu entry the active tab group belongs under, or null
   * when no section is active. Matching uses the longest shared path prefix so
   * detail pages (e.g. /pages/cranix/hwconfs/details/5) attach to their section
   * entry even though the URL differs.
   */
  get submenuEntryUrl(): string | null {
    const group = this.tabNav.tabs();
    if (!group || group.tabs.length === 0) {
      return null;
    }
    if (!this.currentUrl().startsWith(group.baseUrl)) {
      return null;
    }
    let best: string | null = null;
    let bestLength = 0;
    for (const page of this.authService.appPages as { url: string }[]) {
      const length = this.sharedPrefixLength(page.url, group.baseUrl);
      if (length > bestLength) {
        bestLength = length;
        best = page.url;
      }
    }
    return bestLength >= 3 ? best : null;
  }

  private sharedPrefixLength(a: string, b: string): number {
    const left = a.split('/').filter(Boolean);
    const right = b.split('/').filter(Boolean);
    let i = 0;
    while (i < left.length && i < right.length && left[i] === right[i]) {
      i++;
    }
    return i;
  }

  ngAfterViewInit(): void {
    this.shellService.register(this.sidenav);
  }

  ngOnDestroy(): void {
    this.shellService.register(null);
  }
}
