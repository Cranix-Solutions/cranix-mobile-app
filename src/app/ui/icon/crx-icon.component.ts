import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MatIconRegistry } from '@angular/material/icon';

import { PlatformService } from '../platform.service';
import { CUSTOM_SVG_ICONS, isSvgIcon, materialIconName } from './icon-map';

/**
 * Platform-aware icon.
 *
 * Usage: <crx-icon name="trash" color="danger"></crx-icon>
 *
 * The input name is always an Ionic icon name, so feature templates can be
 * converted once. Desktop renders a Material icon, mobile an Ionic icon.
 */
@Component({
  standalone: false,
  selector: 'crx-icon',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    @if (platform.isMobile()) {
      <crx-icon-mobile [name]="name" [color]="color" [size]="size"></crx-icon-mobile>
    } @else {
      @if (svg) {
        <mat-icon
          [svgIcon]="mapped"
          [style.color]="cssColor"
          [style.font-size]="cssSize"
          [style.width]="cssSize"
          [style.height]="cssSize"
          aria-hidden="true"></mat-icon>
      } @else {
        <mat-icon
          [style.color]="cssColor"
          [style.font-size]="cssSize"
          [style.width]="cssSize"
          [style.height]="cssSize"
          aria-hidden="true">{{ mapped }}</mat-icon>
      }
    }
  `,
})
export class CrxIconComponent {
  @Input({ required: true }) name: string;
  @Input() color: string;
  @Input() size: string | number;

  constructor(
    public platform: PlatformService,
    private iconRegistry: MatIconRegistry,
    private sanitizer: DomSanitizer,
  ) {
    for (const [iconName, file] of Object.entries(CUSTOM_SVG_ICONS)) {
      this.iconRegistry.addSvgIcon(
        iconName,
        this.sanitizer.bypassSecurityTrustResourceUrl('assets/custom-ion-icons/' + file),
      );
    }
  }

  get mapped(): string {
    return materialIconName(this.name);
  }

  get svg(): boolean {
    return isSvgIcon(this.mapped);
  }

  get cssColor(): string {
    switch (this.color) {
      case 'primary': return 'var(--crx-primary)';
      case 'secondary': return 'var(--crx-accent)';
      case 'tertiary': return '#5260ff';
      case 'success': return 'var(--crx-success)';
      case 'warning': return 'var(--crx-warning)';
      case 'danger': return 'var(--crx-danger)';
      case 'medium': return '#92949c';
      case 'light': return '#dae6e4';
      case 'dark': return '#222428';
      default: return 'inherit';
    }
  }

  get cssSize(): string {
    if (this.size === 'small') {
      return '18px';
    }
    if (this.size === 'large') {
      return '32px';
    }
    if (typeof this.size === 'number') {
      return this.size + 'px';
    }
    return '24px';
  }
}
