import { Injectable } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { firstValueFrom } from 'rxjs';

import { LanguageService } from 'src/app/services/language.service';
import { Settings } from 'src/app/shared/models/server-models';
import { MobileUiService } from 'src/app/mobile/ui/mobile-ui.service';
import { PlatformService } from './platform.service';
import { ConfirmDialogComponent } from './dialog/confirm-dialog.component';
import { LoadingDialogComponent } from './dialog/loading-dialog.component';
import { SettingsDialogComponent } from './dialog/settings-dialog.component';

export type CrxMessageKind = 'success' | 'danger' | 'warning' | 'info';

/**
 * Platform-aware facade for notifications, confirmations, loading overlays and
 * the settings editor.
 *
 * Desktop: Angular Material (snackbar, dialog, spinner).
 * Mobile:  the Ionic implementation in MobileUiService.
 *
 * Feature code must use this service instead of Ionic overlay controllers so
 * the Ionic dependency stays inside src/app/mobile.
 */
@Injectable({
  providedIn: 'root'
})
export class UiService {
  private loadingRef: MatDialogRef<LoadingDialogComponent> | null = null;
  private loadingBusy = false;

  constructor(
    private platform: PlatformService,
    private mobileUi: MobileUiService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private languageService: LanguageService,
  ) {}

  trans(key: string): string {
    return this.languageService.trans(key);
  }

  toast(message: string, kind: CrxMessageKind = 'info', duration = 4000): void {
    if (this.platform.isMobile()) {
      this.mobileUi.toast(message, kind, duration);
      return;
    }
    this.snackBar.open(message, undefined, {
      duration,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['crx-snackbar', 'crx-snackbar-' + kind],
    });
  }

  async confirm(title: string, message: string): Promise<boolean> {
    if (this.platform.isMobile()) {
      return this.mobileUi.confirm(title, message);
    }
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title, message },
      autoFocus: false,
      maxWidth: '95vw',
    });
    const result = await firstValueFrom(ref.afterClosed());
    return result === true;
  }

  async showLoading(message?: string): Promise<boolean> {
    if (this.platform.isMobile()) {
      return this.mobileUi.showLoading(message);
    }
    if (this.loadingBusy) {
      return false;
    }
    this.loadingBusy = true;
    this.loadingRef = this.dialog.open(LoadingDialogComponent, {
      data: {
        message: message || this.languageService.trans('Request was sent. Please be patient!'),
      },
      disableClose: true,
      autoFocus: false,
      panelClass: 'crx-loading-dialog',
      backdropClass: 'crx-loading-backdrop',
    });
    return true;
  }

  async hideLoading(): Promise<void> {
    if (this.platform.isMobile()) {
      return this.mobileUi.hideLoading();
    }
    const ref = this.loadingRef;
    this.loadingRef = null;
    this.loadingBusy = false;
    if (ref) {
      await ref.close();
    }
  }

  async openSettings(settings: Settings): Promise<Settings | undefined> {
    if (this.platform.isMobile()) {
      return this.mobileUi.openSettings(settings);
    }
    const ref = this.dialog.open(SettingsDialogComponent, {
      data: { settings },
      autoFocus: false,
      width: '640px',
      maxWidth: '95vw',
    });
    return firstValueFrom(ref.afterClosed());
  }
}
