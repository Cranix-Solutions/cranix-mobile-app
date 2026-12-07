import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { CranixListComponent } from 'src/app/shared/cranix-list/cranix-list.component';

/** Mobile (Ionic) list toolbar. */
@Component({
  standalone: false,
  selector: 'crx-list-toolbar-mobile',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './crx-list-toolbar-mobile.component.html',
})
export class CrxListToolbarMobileComponent {
  @Input({ required: true }) host: CranixListComponent;
}
