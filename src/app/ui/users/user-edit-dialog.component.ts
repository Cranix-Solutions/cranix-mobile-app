import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { GenericObjectService } from 'src/app/services/generic-object.service';
import { LanguageService } from 'src/app/services/language.service';
import { User } from 'src/app/shared/models/data-model';

export interface UserEditDialogData {
  user: User;
  action: 'add' | 'modify';
}

/** Desktop (Angular Material) user editor used by the Users list. */
@Component({
  standalone: false,
  selector: 'crx-user-edit-dialog',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './user-edit-dialog.component.html',
  styleUrls: ['./user-edit-dialog.component.scss'],
})
export class UserEditDialogComponent {
  user: User;
  action: 'add' | 'modify';
  roles: string[] = [];
  saving = false;
  mailAliasesText = '';

  constructor(
    public dialogRef: MatDialogRef<UserEditDialogComponent, boolean>,
    @Inject(MAT_DIALOG_DATA) public data: UserEditDialogData,
    private objectService: GenericObjectService,
    private languageService: LanguageService,
  ) {
    this.user = { ...data.user };
    this.action = data.action;
    this.roles = this.objectService.selects['role'] || [];
    this.mailAliasesText = Array.isArray(this.user.mailAliases)
      ? this.user.mailAliases.join(', ')
      : (this.user.mailAliases || '');
  }

  get isAdd(): boolean {
    return this.action === 'add';
  }

  get title(): string {
    return (this.isAdd ? 'Add user' : 'Edit user');
  }

  save(): void {
    if (this.saving) {
      return;
    }
    if (!this.user.uid || !this.user.surName || !this.user.givenName || !this.user.role) {
      this.objectService.warningMessage(this.languageService.trans('Please fill in all required fields!'));
      return;
    }
    this.saving = true;
    const payload = this.buildPayload();
    this.objectService.applyAction(payload, 'user', this.action).subscribe({
      next: (val) => {
        this.objectService.responseMessage(val);
        if (val.code === 'OK') {
          this.objectService.getAllObject('user');
          this.dialogRef.close(true);
        } else {
          this.saving = false;
        }
      },
      error: (err) => {
        this.objectService.errorMessage(this.languageService.trans('An error was accoured'));
        this.saving = false;
      },
    });
  }

  cancel(): void {
    this.dialogRef.close(false);
  }

  private buildPayload(): any {
    const payload: any = {
      uid: this.user.uid,
      surName: this.user.surName,
      givenName: this.user.givenName,
      birthDay: this.user.birthDay,
      role: this.user.role,
      mustChange: this.user.mustChange,
      emailAddress: this.user.emailAddress,
      telephoneNumber: this.user.telephoneNumber,
      msQuota: this.user.msQuota,
      fsQuota: this.user.fsQuota,
    };
    if (!this.isAdd) {
      payload.id = this.user.id;
      payload.uuid = this.user.uuid;
    }
    if (this.user.password) {
      payload.password = this.user.password;
    }
    if (this.mailAliasesText) {
      payload.mailAliases = this.mailAliasesText.split(',').map(alias => alias.trim()).filter(alias => alias);
    } else {
      payload.mailAliases = [];
    }
    return payload;
  }
}
