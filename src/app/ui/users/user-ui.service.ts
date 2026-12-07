import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';

import { User, UsersImport } from 'src/app/shared/models/data-model';
import { UserMobileService } from 'src/app/mobile/users/user-mobile.service';
import { PlatformService } from '../platform.service';
import { UserEditDialogComponent } from './user-edit-dialog.component';
import { UserGroupsDialogComponent } from './user-groups-dialog.component';
import { UserImportStartDialogComponent } from './user-import-start-dialog.component';
import { UserImportResultDialogComponent } from './user-import-result-dialog.component';

/**
 * Platform-aware dialogs for the Users vertical slice.
 *
 * Desktop uses Angular Material dialogs. Mobile delegates to UserMobileService,
 * which owns the Ionic modals.
 */
@Injectable({
  providedIn: 'root'
})
export class UserUiService {
  constructor(
    private platform: PlatformService,
    private mobile: UserMobileService,
    private dialog: MatDialog,
  ) {}

  async openEdit(user: User, action: 'add' | 'modify', objectKeys: string[]): Promise<void> {
    if (this.platform.isMobile()) {
      return this.mobile.openEdit(user, action, objectKeys);
    }
    const ref = this.dialog.open(UserEditDialogComponent, {
      data: { user, action },
      autoFocus: false,
      width: '680px',
      maxWidth: '95vw',
    });
    await firstValueFrom(ref.afterClosed());
  }

  async openGroups(user: User): Promise<void> {
    if (this.platform.isMobile()) {
      return this.mobile.openGroups();
    }
    const ref = this.dialog.open(UserGroupsDialogComponent, {
      data: { user },
      autoFocus: false,
      maxWidth: '95vw',
    });
    await firstValueFrom(ref.afterClosed());
  }

  async openImportStart(userImport: UsersImport): Promise<boolean> {
    if (this.platform.isMobile()) {
      return this.mobile.openImportStart(userImport);
    }
    const ref = this.dialog.open(UserImportStartDialogComponent, {
      autoFocus: false,
      width: '720px',
      maxWidth: '95vw',
    });
    return (await firstValueFrom(ref.afterClosed())) === true;
  }

  async openImportResult(userImport: UsersImport): Promise<void> {
    if (this.platform.isMobile()) {
      return this.mobile.openImportResult(userImport);
    }
    const ref = this.dialog.open(UserImportResultDialogComponent, {
      data: { import: userImport },
      autoFocus: false,
      width: '720px',
      maxWidth: '95vw',
    });
    await firstValueFrom(ref.afterClosed());
  }
}
