import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Ionic implementation of <crx-page>. Only used on the mobile UI. */
@Component({
  standalone: false,
  selector: 'crx-page-mobile',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ion-content [fullscreen]="fullscreen" [scrollY]="scrollY">
      <ng-content></ng-content>
    </ion-content>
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
export class CrxPageMobileComponent {
  @Input() fullscreen = false;
  @Input() scrollY = true;
}
