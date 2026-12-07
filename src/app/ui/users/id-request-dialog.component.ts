import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { IdRequest } from 'src/app/shared/models/data-model';

export interface IdRequestDialogData {
  request: IdRequest;
}

/** Desktop (Angular Material) editor for a single ID-card request. */
@Component({
  standalone: false,
  selector: 'crx-id-request-dialog',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './id-request-dialog.component.html',
  styleUrls: ['./id-request-dialog.component.scss'],
})
export class IdRequestDialogComponent {
  request: IdRequest;

  constructor(
    public dialogRef: MatDialogRef<IdRequestDialogComponent, 'save' | 'delete' | undefined>,
    @Inject(MAT_DIALOG_DATA) public data: IdRequestDialogData,
  ) {
    this.request = data.request;
  }

  get saveDisabled(): boolean {
    return !(this.request.comment.length !== 0 || (this.request.allowed && this.request.validUntil));
  }

  save(): void {
    this.dialogRef.close('save');
  }

  remove(): void {
    this.dialogRef.close('delete');
  }

  close(): void {
    this.dialogRef.close(undefined);
  }
}
