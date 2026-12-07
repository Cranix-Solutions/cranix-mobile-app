import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Ionic implementation of <crx-icon>. Only used on the mobile UI. */
@Component({
  standalone: false,
  selector: 'crx-icon-mobile',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ion-icon
      [name]="name"
      [color]="color"
      [size]="ionicSize"
      aria-hidden="true"></ion-icon>
  `,
})
export class CrxIconMobileComponent {
  @Input({ required: true }) name: string;
  @Input() color: string;
  @Input() size: string | number;

  get ionicSize(): string {
    if (this.size === 'small' || this.size === 'large') {
      return this.size;
    }
    return undefined;
  }
}
