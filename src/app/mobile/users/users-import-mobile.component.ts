import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { UsersImportComponent } from 'src/app/protected/cranix/users/lists/users-import.component';

/** Mobile (Ionic) user import tab. */
@Component({
  standalone: false,
  selector: 'crx-users-import-mobile',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './users-import-mobile.component.html',
})
export class UsersImportMobileComponent {
  @Input({ required: true }) host: UsersImportComponent;
}
