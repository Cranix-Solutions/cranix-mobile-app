import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';

import { GenericObjectService } from 'src/app/services/generic-object.service';
import { LanguageService } from 'src/app/services/language.service';
import { UsersService } from 'src/app/services/users.service';
import { UsersImport } from 'src/app/shared/models/data-model';

/** Desktop (Angular Material) user import starter. */
@Component({
  standalone: false,
  selector: 'crx-user-import-start-dialog',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './user-import-start-dialog.component.html',
  styleUrls: ['./user-import-start-dialog.component.scss'],
})
export class UserImportStartDialogComponent {
  userImport: UsersImport = new UsersImport();
  roles: string[] = [];
  languages: string[] = [];
  identifiers: string[] = [];
  file: File | null = null;
  saving = false;

  constructor(
    public dialogRef: MatDialogRef<UserImportStartDialogComponent, boolean>,
    private objectService: GenericObjectService,
    private usersService: UsersService,
    private languageService: LanguageService,
  ) {
    this.roles = this.objectService.selects['role'] || [];
    this.languages = this.objectService.selects['lang'] || ['DE', 'EN'];
    this.identifiers = this.objectService.selects['identifier'] || ['sn-gn-bd', 'uuid', 'uid'];
    this.userImport.lang = (this.languageService.language || 'de').toUpperCase();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.file = input.files && input.files.length > 0 ? input.files[0] : null;
  }

  save(): void {
    if (this.saving) {
      return;
    }
    if (!this.file) {
      this.objectService.warningMessage(this.languageService.trans('Please select a file!'));
      return;
    }
    const formData = new FormData();
    formData.append('file', this.file, this.file.name);
    formData.append('role', this.userImport.role);
    formData.append('lang', this.userImport.lang);
    formData.append('identifier', this.userImport.identifier);
    formData.append('test', this.userImport.test ? 'true' : 'false');
    formData.append('password', this.userImport.password);
    formData.append('mustChange', this.userImport.mustChange ? 'true' : 'false');
    formData.append('full', this.userImport.full ? 'true' : 'false');
    formData.append('allClasses', this.userImport.allClasses ? 'true' : 'false');
    formData.append('cleanClassDirs', this.userImport.cleanClassDirs ? 'true' : 'false');
    formData.append('resetPassword', this.userImport.resetPassword ? 'true' : 'false');
    formData.append('appendBirthdayToPassword', this.userImport.appendBirthdayToPassword ? 'true' : 'false');
    formData.append('appendClassToPassword', this.userImport.appendClassToPassword ? 'true' : 'false');

    this.saving = true;
    this.objectService.requestSent();
    this.usersService.importUsers(formData).subscribe({
      next: (val) => {
        this.objectService.responseMessage(val);
        if (val.code === 'OK') {
          this.dialogRef.close(true);
        } else {
          this.saving = false;
        }
      },
      error: () => {
        this.objectService.errorMessage(this.languageService.trans('An error was accoured'));
        this.saving = false;
      },
    });
  }

  cancel(): void {
    this.dialogRef.close(false);
  }
}
