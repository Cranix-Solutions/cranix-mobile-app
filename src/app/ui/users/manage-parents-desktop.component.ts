import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { ManageParentsComponent } from 'src/app/protected/cranix/users/lists/manage-parents/manage-parents.component';

/** Desktop (Angular Material) parents / PTM management tab. */
@Component({
  standalone: false,
  selector: 'crx-manage-parents-desktop',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './manage-parents-desktop.component.html',
  styleUrls: ['./manage-parents-desktop.component.scss'],
})
export class ManageParentsDesktopComponent {
  @Input({ required: true }) host: ManageParentsComponent;
}
