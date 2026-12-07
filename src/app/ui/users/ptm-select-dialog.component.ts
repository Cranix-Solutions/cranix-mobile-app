import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { ParentTeacherMeeting } from 'src/app/shared/models/data-model';

export interface PtmSelectDialogData {
  nextPtms: ParentTeacherMeeting[];
  formerPtms: ParentTeacherMeeting[];
}

/** Desktop (Angular Material) parent teacher meeting picker. */
@Component({
  standalone: false,
  selector: 'crx-ptm-select-dialog',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './ptm-select-dialog.component.html',
  styleUrls: ['./ptm-select-dialog.component.scss'],
})
export class PtmSelectDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<PtmSelectDialogComponent, ParentTeacherMeeting>,
    @Inject(MAT_DIALOG_DATA) public data: PtmSelectDialogData,
  ) {}

  select(ptm: ParentTeacherMeeting): void {
    this.dialogRef.close(ptm);
  }

  cancel(): void {
    this.dialogRef.close(undefined);
  }
}
