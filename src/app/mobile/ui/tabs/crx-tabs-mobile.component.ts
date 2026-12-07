import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { CrxTab } from 'src/app/ui/tabs/crx-tab.model';

/** Mobile implementation of <crx-tabs>. Only used on the mobile UI. */
@Component({
  standalone: false,
  selector: 'crx-tabs-mobile',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom" translucent>
        @for (tab of tabs; track tab.route) {
          <ion-tab-button [tab]="tab.route">
            <ion-icon [name]="tab.icon"></ion-icon>
          </ion-tab-button>
        }
      </ion-tab-bar>
    </ion-tabs>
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
export class CrxTabsMobileComponent {
  @Input({ required: true }) tabs: CrxTab[] = [];
}
