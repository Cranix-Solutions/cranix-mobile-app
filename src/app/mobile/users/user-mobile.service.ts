import { Injectable } from '@angular/core';
import { ModalController } from '@ionic/angular/lazy';

import { ObjectsEditComponent } from 'src/app/shared/objects-edit/objects-edit.component';
import { ShowImportComponent } from 'src/app/shared/actions/show-import/show-import.component';
import { User, UsersImport } from 'src/app/shared/models/data-model';
import { UserGroupsPage } from './user-groups.page';

/**
 * Mobile-only user dialogs. Rendered with Ionic modals and kept out of the
 * shared UsersComponent so the desktop code path stays Ionic-free.
 */
@Injectable({
  providedIn: 'root'
})
export class UserMobileService {
  constructor(private modalController: ModalController) {}

  async openEdit(user: User, action: 'add' | 'modify', objectKeys: string[]): Promise<void> {
    const modal = await this.modalController.create({
      component: ObjectsEditComponent,
      cssClass: 'medium-modal',
      componentProps: {
        objectType: 'user',
        objectAction: action,
        object: user,
        objectKeys,
      },
      animated: true,
      showBackdrop: true,
    });
    await modal.present();
  }

  async openGroups(): Promise<void> {
    const modal = await this.modalController.create({
      component: UserGroupsPage,
      cssClass: 'big-modal',
      animated: true,
      showBackdrop: true,
    });
    await modal.present();
  }

  async openImportStart(userImport: UsersImport): Promise<boolean> {
    const modal = await this.modalController.create({
      component: ObjectsEditComponent,
      cssClass: 'medium-modal',
      componentProps: {
        objectType: 'userImport',
        objectAction: 'add',
        object: userImport,
      },
      animated: true,
      showBackdrop: true,
    });
    await modal.present();
    const result = await modal.onDidDismiss();
    return !!result.data;
  }

  async openImportResult(userImport: UsersImport): Promise<void> {
    const modal = await this.modalController.create({
      component: ShowImportComponent,
      cssClass: 'big-modal',
      componentProps: {
        import: userImport,
      },
      animated: true,
      showBackdrop: true,
    });
    await modal.present();
  }
}
