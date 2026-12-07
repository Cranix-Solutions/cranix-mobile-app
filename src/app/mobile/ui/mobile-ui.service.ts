import { Injectable } from '@angular/core';
import {
  AlertController,
  LoadingController,
  ModalController,
  PopoverController,
  ToastController,
} from '@ionic/angular/lazy';

import { LanguageService } from 'src/app/services/language.service';
import { ObjectsEditComponent } from 'src/app/shared/objects-edit/objects-edit.component';

export type CrxMessageKind = 'success' | 'danger' | 'warning' | 'info';

/**
 * Ionic implementation of all overlays. Only used when PlatformService says
 * the application runs in mobile mode. Keep all Ionic controller usage here.
 */
@Injectable({
  providedIn: 'root'
})
export class MobileUiService {
  private loading: HTMLIonLoadingElement | null = null;
  private loadingBusy = false;

  constructor(
    private alertController: AlertController,
    private loadingController: LoadingController,
    private modalController: ModalController,
    private popoverController: PopoverController,
    private toastController: ToastController,
    private languageService: LanguageService,
  ) {}

  async toast(message: string, kind: CrxMessageKind = 'info', duration = 4000): Promise<void> {
    const toast = await this.toastController.create({
      position: 'middle',
      message,
      cssClass: 'crx-toast',
      color: kind,
      duration,
      buttons: [
        { text: '', role: 'cancel', icon: 'close' },
      ],
    });
    await toast.present();
  }

  async confirm(title: string, message: string): Promise<boolean> {
    return new Promise<boolean>(async resolve => {
      const alert = await this.alertController.create({
        header: title || this.languageService.trans('Confirm!'),
        message,
        buttons: [
          {
            text: this.languageService.trans('Cancel'),
            role: 'cancel',
            handler: () => resolve(false),
          },
          {
            text: 'OK',
            handler: () => resolve(true),
          },
        ],
      });
      alert.onDidDismiss().then(() => resolve(false));
      await alert.present();
    });
  }

  async showLoading(message: string): Promise<boolean> {
    if (this.loadingBusy) {
      return false;
    }
    this.loadingBusy = true;
    try {
      this.loading = await this.loadingController.create({
        message: message || this.languageService.trans('Request was sent. Please be patient!'),
        spinner: 'circles',
        backdropDismiss: false,
        translucent: true,
      });
      await this.loading.present();
      return true;
    } catch (error) {
      this.loadingBusy = false;
      this.loading = null;
      return false;
    }
  }

  async hideLoading(): Promise<void> {
    if (!this.loading) {
      return;
    }
    const loading = this.loading;
    this.loading = null;
    this.loadingBusy = false;
    try {
      await loading.dismiss();
    } catch (error) {
      // The overlay may already be dismissed by Ionic.
    }
  }

  async openModal(component: any, componentProps: any = {}, cssClass = 'medium-modal'): Promise<HTMLIonModalElement> {
    const modal = await this.modalController.create({
      component,
      componentProps,
      cssClass,
      animated: true,
      showBackdrop: true,
    });
    await modal.present();
    return modal;
  }

  async openPopover(component: any, event: any, componentProps: any = {}): Promise<HTMLIonPopoverElement> {
    const popover = await this.popoverController.create({
      component,
      event,
      componentProps,
      translucent: true,
      animated: true,
      showBackdrop: true,
    });
    await popover.present();
    return popover;
  }

  /**
   * Mobile settings editor. The desktop equivalent is SettingsDialogComponent.
   */
  async openSettings(settings: any): Promise<any> {
    const modal = await this.openModal(ObjectsEditComponent, {
      objectType: 'settings',
      objectAction: 'modify',
      object: settings,
    });
    const result = await modal.onDidDismiss();
    return result.data || undefined;
  }
}
