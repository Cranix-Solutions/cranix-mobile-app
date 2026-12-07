import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface ConfirmDialogData {
  title?: string;
  message: string;
  okText?: string;
  cancelText?: string;
}

/** Desktop confirmation dialog. The mobile equivalent lives in MobileUiService. */
@Component({
  standalone: false,
  selector: 'crx-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <h2 mat-dialog-title>{{ data.title || ('Confirm!' | translate) }}</h2>
    <mat-dialog-content>
      <p class="crx-confirm-message">{{ data.message }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="dialogRef.close(false)">
        {{ data.cancelText || ('Cancel' | translate) }}
      </button>
      <button mat-flat-button color="primary" type="button" (click)="dialogRef.close(true)">
        {{ data.okText || 'OK' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .crx-confirm-message {
      margin: 8px 0 16px;
      white-space: pre-line;
    }
    mat-dialog-content {
      min-width: 320px;
    }
  `],
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent, boolean>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData,
  ) {}
}
