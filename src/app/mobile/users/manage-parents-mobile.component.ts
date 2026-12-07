import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { ManageParentsComponent } from 'src/app/protected/cranix/users/lists/manage-parents/manage-parents.component';

/** Mobile (Ionic) parents / PTM management tab. */
@Component({
  standalone: false,
  selector: 'crx-manage-parents-mobile',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './manage-parents-mobile.component.html',
})
export class ManageParentsMobileComponent {
  @Input({ required: true }) host: ManageParentsComponent;
}
