import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { CranixListComponent } from 'src/app/shared/cranix-list/cranix-list.component';

/** Desktop (Angular Material) list toolbar. */
@Component({
  standalone: false,
  selector: 'crx-list-toolbar-desktop',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './crx-list-toolbar-desktop.component.html',
  styleUrls: ['./crx-list-toolbar-desktop.component.scss'],
})
export class CrxListToolbarDesktopComponent {
  @Input({ required: true }) host: CranixListComponent;
}
