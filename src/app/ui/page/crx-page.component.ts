import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { PlatformService } from '../platform.service';

/**
 * Responsive page content container.
 *
 * Desktop: a normal Material page container with padding.
 * Mobile: ion-content, preserving the existing Ionic scrolling behaviour.
 */
@Component({
  standalone: false,
  selector: 'crx-page',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    @if (platform.isMobile()) {
      <crx-page-mobile [fullscreen]="fullscreen" [scrollY]="scrollY">
        <ng-content></ng-content>
      </crx-page-mobile>
    } @else {
      <div class="crx-page-content" [class.crx-no-padding]="!padding">
        <ng-content></ng-content>
      </div>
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
export class CrxPageComponent {
  @Input() fullscreen = false;
  @Input() scrollY = true;
  @Input() padding = true;

  constructor(public platform: PlatformService) {}
}
