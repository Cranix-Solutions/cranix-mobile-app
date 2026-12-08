import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { SystemService } from 'src/app/services/system.service';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { LoadingService } from 'src/app/services/loading.service';
import { AlertController } from '@ionic/angular/lazy';
import { LangChangeEvent } from '@ngx-translate/core';
import { LanguageService } from 'src/app/services/language.service';

@Component({
  standalone: false,
    selector: 'cranix-system-addons',
  templateUrl: './system-addons.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./system-addons.component.scss'],
})
export class SystemAddonsComponent implements OnInit {

  action = "";
  key = "";
  disabled = false;
  isModalOpen = false;
  modalContent = "";


  constructor(
    public alertController: AlertController,
    public languageService: LanguageService,
    public objectService: GenericObjectService,
    public systemService: SystemService,
    private loadingService: LoadingService
  ) { }

  ngOnInit() {
    this.systemService.getAddons();
  }

  changeAddon() {
    this.action = ""
    this.key = ""
    console.log(this.systemService.selectedAddon,
      this.systemService.addonActions,
      this.systemService.addonKeys)
  }

  async applyAction() {
    if (!this.action) {
      return
    }
    this.disabled = true;
    const alert = await this.alertController.create({
      header: this.languageService.trans("Do you want to execute following addon action:")
        + " '" + this.systemService.selectedAddon + "'"
        + " '" + this.action + "'",
      buttons: [
        {
          text: this.languageService.trans('Cancel'),
          role: 'cancel',
          cssClass: 'secondary',
          handler: (blah) => {
            this.action = "";
          }
        }, {
          text: this.languageService.trans('OK'),
          handler: () => {
            this.systemService.applyAction(this.action).subscribe(
              (val) => {
                this.disabled = false;
                this.objectService.responseMessage(val)
                this.action = "";
              }
            )
            console.log('Confirm Okay');
          }
        }
      ]
    });
    await alert.present();
  }

  async getKey() {
    if (!this.key) {
      return
    }
    if (!await this.loadingService.show()) { return; }
    this.disabled = true;
    this.systemService.getKey(this.key).subscribe({
      next: async (val) => {
        await this.loadingService.hide();
        this.modalContent = val;
        this.disabled = false;
        this.key = "";
        this.isModalOpen = true;
      },
      error: async (err) => {
        await this.loadingService.hide();
        this.objectService.errorMessage(err);
      }
    })
  }

  closeModal() {
    this.key = "";
    this.isModalOpen = false;
  }
}
