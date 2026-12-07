import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface PtmSettingsDialogData {
  settings: any;
}

/** Desktop (Angular Material) parent teacher meeting settings editor. */
@Component({
  standalone: false,
  selector: 'crx-ptm-settings-dialog',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './ptm-settings-dialog.component.html',
  styleUrls: ['./ptm-settings-dialog.component.scss'],
})
export class PtmSettingsDialogComponent {
  settings: any;
  yesNo = ['yes', 'no'];
  delays = ['1', '2', '3', '4'];

  constructor(
    public dialogRef: MatDialogRef<PtmSettingsDialogComponent, any>,
    @Inject(MAT_DIALOG_DATA) public data: PtmSettingsDialogData,
  ) {
    this.settings = { ...data.settings };
  }

  save(): void {
    this.dialogRef.close(this.settings);
  }

  cancel(): void {
    this.dialogRef.close(undefined);
  }
}
