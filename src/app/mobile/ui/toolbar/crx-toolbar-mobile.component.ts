import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { CranixToolbarComponent } from 'src/app/shared/cranix-toolbar/cranix-toolbar.component';

/** Mobile (Ionic) toolbar. Rendered by CranixToolbarComponent on small screens. */
@Component({
  standalone: false,
  selector: 'crx-toolbar-mobile',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './crx-toolbar-mobile.component.html',
})
export class CrxToolbarMobileComponent {
  @Input({ required: true }) host: CranixToolbarComponent;
}
