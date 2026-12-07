import { ChangeDetectionStrategy, Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { GenericObjectService } from 'src/app/services/generic-object.service';
import { LanguageService } from 'src/app/services/language.service';
import { UsersService } from 'src/app/services/users.service';
import { Group, User } from 'src/app/shared/models/data-model';

export interface UserGroupsDialogData {
  user: User;
}

/** Desktop (Angular Material) group membership editor for a user. */
@Component({
  standalone: false,
  selector: 'crx-user-groups-dialog',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './user-groups-dialog.component.html',
  styleUrls: ['./user-groups-dialog.component.scss'],
})
export class UserGroupsDialogComponent implements OnInit {
  memberGroups: Group[] = [];
  availableGroups: Group[] = [];
  busy = false;

  constructor(
    public dialogRef: MatDialogRef<UserGroupsDialogComponent, void>,
    @Inject(MAT_DIALOG_DATA) public data: UserGroupsDialogData,
    private objectService: GenericObjectService,
    private usersService: UsersService,
    private languageService: LanguageService,
  ) {}

  ngOnInit(): void {
    this.readGroups();
  }

  get user(): User {
    return this.data.user;
  }

  addToGroup(group: Group): void {
    if (this.busy) {
      return;
    }
    this.busy = true;
    this.objectService.requestSent();
    this.usersService.addUserToGroup(this.user.id, group.id).subscribe({
      next: (val) => {
        this.objectService.responseMessage(val);
        this.readGroups();
      },
      error: () => {
        this.objectService.errorMessage(this.languageService.trans('An error was accoured'));
        this.busy = false;
      },
      complete: () => { this.busy = false; },
    });
  }

  removeFromGroup(group: Group): void {
    if (this.busy) {
      return;
    }
    this.busy = true;
    this.objectService.requestSent();
    this.usersService.removeUserFromGroup(this.user.id, group.id).subscribe({
      next: (val) => {
        this.objectService.responseMessage(val);
        this.readGroups();
      },
      error: () => {
        this.objectService.errorMessage(this.languageService.trans('An error was accoured'));
        this.busy = false;
      },
      complete: () => { this.busy = false; },
    });
  }

  close(): void {
    this.dialogRef.close();
  }

  private readGroups(): void {
    this.usersService.getUsersGroups(this.user.id).subscribe(member => {
      this.memberGroups = member;
      this.usersService.getUsersAvailableGroups(this.user.id).subscribe(available => {
        this.availableGroups = available;
      });
    });
  }
}
