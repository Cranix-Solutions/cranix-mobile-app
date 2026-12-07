import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Desktop implementation of <crx-tabs>.
 *
 * The tab navigation lives in the sidenav (see DesktopShellComponent), so the
 * desktop component only renders the routed content.
 */
@Component({
  standalone: false,
  selector: 'crx-tabs-desktop',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<router-outlet></router-outlet>`,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      min-height: 0;
    }
  `],
})
export class CrxTabsDesktopComponent {}
