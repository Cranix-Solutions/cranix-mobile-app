import { ChangeDetectionStrategy, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { interval, Subscription } from 'rxjs';
import { takeWhile } from 'rxjs/operators';

import { UsersService } from 'src/app/services/users.service';
import { UsersImport } from 'src/app/shared/models/data-model';

export interface UserImportResultDialogData {
  import: UsersImport;
}

/** Desktop (Angular Material) user import result / log viewer. */
@Component({
  standalone: false,
  selector: 'crx-user-import-result-dialog',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './user-import-result-dialog.component.html',
  styleUrls: ['./user-import-result-dialog.component.scss'],
})
export class UserImportResultDialogComponent implements OnInit, OnDestroy {
  userImport: UsersImport;
  private alive = true;
  private poll?: Subscription;

  constructor(
    public dialogRef: MatDialogRef<UserImportResultDialogComponent, void>,
    @Inject(MAT_DIALOG_DATA) public data: UserImportResultDialogData,
    private usersService: UsersService,
  ) {
    this.userImport = data.import;
  }

  ngOnInit(): void {
    this.poll = interval(5000)
      .pipe(takeWhile(() => this.alive))
      .subscribe(() => this.refresh());
  }

  ngOnDestroy(): void {
    this.alive = false;
    this.poll?.unsubscribe();
  }

  refresh(): void {
    if (!this.userImport?.startTime) {
      return;
    }
    this.usersService.getUserImport(this.userImport.startTime).subscribe({
      next: (val) => { this.userImport = val; },
    });
  }

  close(): void {
    this.dialogRef.close();
  }
}
