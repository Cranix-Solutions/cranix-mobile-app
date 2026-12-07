import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { UsersImportComponent } from 'src/app/protected/cranix/users/lists/users-import.component';

/** Desktop (Angular Material) user import tab. */
@Component({
  standalone: false,
  selector: 'crx-users-import-desktop',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './users-import-desktop.component.html',
  styleUrls: ['./users-import-desktop.component.scss'],
})
export class UsersImportDesktopComponent {
  @Input({ required: true }) host: UsersImportComponent;

  displayedColumns = [
    'startTime',
    'role',
    'identifier',
    'password',
    'mustChange',
    'resetPassword',
    'full',
    'allClasses',
    'cleanClassDirs',
    'actions',
  ];
}
