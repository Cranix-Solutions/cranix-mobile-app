import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { Settings } from 'src/app/shared/models/server-models';
import { LanguageService } from 'src/app/services/language.service';

export interface SettingsDialogData {
  settings: Settings;
}

/**
 * Desktop settings editor. The mobile UI keeps using the Ionic
 * ObjectsEditComponent through MobileUiService.
 */
@Component({
  standalone: false,
  selector: 'crx-settings-dialog',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './settings-dialog.component.html',
  styleUrls: ['./settings-dialog.component.scss'],
})
export class SettingsDialogComponent {
  settings: Settings;
  languages: { text: string; value: string }[];
  gridThemes = [
    'ag-theme-alpine',
    'ag-theme-alpine-dark',
    'ag-theme-balham',
    'ag-theme-balham-dark',
    'ag-theme-material',
    'ag-theme-quartz',
    'ag-theme-quartz-dark',
  ];

  constructor(
    public dialogRef: MatDialogRef<SettingsDialogComponent, Settings>,
    @Inject(MAT_DIALOG_DATA) public data: SettingsDialogData,
    private languageService: LanguageService,
  ) {
    this.settings = { ...data.settings };
    this.languages = this.languageService.getLanguages();
  }

  save(): void {
    this.dialogRef.close(this.settings);
  }

  cancel(): void {
    this.dialogRef.close(undefined);
  }
}
