import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

export interface LoadingDialogData {
  message: string;
}

/** Desktop loading overlay. The mobile equivalent lives in MobileUiService. */
@Component({
  standalone: false,
  selector: 'crx-loading-dialog',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="crx-loading-box">
      <mat-spinner diameter="48"></mat-spinner>
      <p>{{ data.message }}</p>
    </div>
  `,
  styles: [`
    .crx-loading-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 24px 32px;
      min-width: 260px;
      text-align: center;
    }
    p {
      margin: 0;
    }
  `],
})
export class LoadingDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: LoadingDialogData) {}
}
