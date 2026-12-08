import { Component, Input, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { AlertController, ModalController } from '@ionic/angular/lazy';
import { HttpClient } from '@angular/common/http';
import { Storage } from '@ionic/storage-angular';
import { interval, Subject, Subscription } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
//Own module
import { AuthenticationService } from 'src/app/services/auth.service';
import { LanguageService } from 'src/app/services/language.service';
import { ObjectsEditComponent } from 'src/app/shared/objects-edit/objects-edit.component';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { CrxTicketService } from 'src/app/services/crxticket.service';
import { UtilsService } from 'src/app/services/utils.service';
import { Settings } from 'src/app/shared/models/server-models';
import { Ticket } from 'src/app/shared/models/cephalix-data-model';
import { Router } from '@angular/router';

@Component({
  standalone: false,
  selector: 'cranix-toolbar',
  templateUrl: './cranix-toolbar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./cranix-toolbar.component.scss'],
})
export class CranixToolbarComponent  implements OnDestroy {

  isPopoverOpen: boolean = false
  roomName: string = "";
  fullName: string = "";
  instituteName: string = "";
  newTickets: number = 0;
  newResponses: number = 0;
  crxTickets: number = 0;
  alive: boolean = true;
  ticketUrl: string = "";
  responseUrl: string = "";
  private destroy$ = new Subject<void>();
  private authSubscription: Subscription;
  private wasAuthenticated: boolean = false;

  @Input() title: string;
  constructor(
    public authService: AuthenticationService,
    public alertController: AlertController,
    private http: HttpClient,
    public storage: Storage,
    public translateService: LanguageService,
    public objectService: GenericObjectService,
    public crxTicketService: CrxTicketService,
    public modalConroller: ModalController,
    public route: Router,
    public utilsService: UtilsService
  ) {
    this.fullName = authService.session.fullName;
    this.roomName = authService.session.roomName;
    this.instituteName = authService.session.instituteName;
    this.ticketUrl = this.utilsService.hostName() + "/tickets/status/RN";
    this.responseUrl = this.utilsService.hostName() + "/support/W"
  }

  ngOnDestroy() {
    this.stopPolling();
  }

  /**
   * Stops the periodic status polls. Ionic keeps the page (and this toolbar)
   * in the DOM after logout, so ngOnDestroy is not called and the intervals
   * would otherwise keep firing with an invalid token. This is also invoked
   * when the authentication state becomes false.
   */
  private stopPolling() {
    if (!this.alive) {
      return;
    }
    console.log("Toolbar closed")
    this.isPopoverOpen = false
    this.alive = false;
    this.destroy$.next();
    this.destroy$.complete();
    this.authSubscription?.unsubscribe();
  }

  ngAfterViewInit() {
    console.log("Toolbar initialized")
    // Stop the polls when the session ends. Only react to a logout, i.e. a
    // false state after having been authenticated: token based sessions keep
    // authenticationState at false, but are still valid.
    this.authSubscription = this.authService.authenticationState.subscribe(state => {
      if (state) {
        this.wasAuthenticated = true;
      } else if (this.wasAuthenticated) {
        this.stopPolling();
      }
    })
    if(this.authService.isAllowed('ticket.manage')){
      this.countTickets();
      interval(30000).pipe(takeUntil(this.destroy$)).subscribe((func => {
        this.countTickets();
      }))
    }
    if(this.authService.isAllowed('cephalix.support')){
      this.countResponses();
      interval(30000).pipe(takeUntil(this.destroy$)).subscribe((func => {
        this.countResponses();
      }))
    }
    if(this.authService.isOneOfAllowed(['crxticket.use','crxticket.worker','crxticket.manager'])){
      this.countCrxTickets();
      interval(30000).pipe(takeUntil(this.destroy$)).subscribe((func => {
        this.countCrxTickets();
      }))
    }
  }

  countCrxTickets(){
    this.crxTicketService.getStatus().subscribe({
      next: (val) => {
        this.crxTickets = (val.N || 0) + (val.R || 0) + (val.W || 0);
      },
      error: (err) => { this.crxTickets = 0; }
    })
  }

  isHelpDeskUser(){
    return this.authService.isAllowed('crxticket.use') &&
      !this.authService.isOneOfAllowed(['crxticket.worker','crxticket.manager']);
  }

  isTicketWorker(){
    return this.authService.isOneOfAllowed(['crxticket.worker','crxticket.manager']);
  }

  countTickets(){
    this.http.get<Ticket[]>(this.ticketUrl, { headers: this.authService.headers }).subscribe({
      next: (val) => {
        this.newTickets = val.length
      }})
  }

  countResponses(){
    this.http.get<Ticket[]>(this.responseUrl, { headers: this.authService.headers }).subscribe({
      next: (val) => {
	 if ( val ) {
            this.newResponses = val.length
	 } else {
            this.newResponses = 0
	 }
      }})
  }
  async logOut() {
    this.isPopoverOpen = false;
    const alert = await this.alertController.create({
      header: this.translateService.trans('Confirm!'),
      message: this.translateService.trans('Do you realy want to logout?'),
      buttons: [
        {
          text: this.translateService.trans('Cancel'),
          role: 'cancel',
        }, {
          text: 'OK',
          handler: () => {
            this.authService.logout();
          }
        }
      ]
    });
    await alert.present();
  }

  async retirectToSettings(ev: Event) {
    let settings: Settings = this.authService.settings;
    if (this.authService.isMD()) {
      delete settings.agGridThema
      delete settings.rowMultiSelectWithClick
      delete settings.checkboxSelection
      delete settings.headerCheckboxSelection
    } else {
      delete settings.lineProPageMD
    }
    settings.lang = this.translateService.language.toUpperCase();
    const modal = await this.modalConroller.create({
      component: ObjectsEditComponent,
      cssClass: 'medium-modal',
      componentProps: {
        objectType: "settings",
        objectAction: "modify",
        object: settings
      },
      animated: true,
      showBackdrop: true
    });
    modal.onDidDismiss().then((dataReturned) => {
      if (dataReturned.data) {
        for (let key of Object.getOwnPropertyNames(dataReturned.data)) {
          this.authService.settings[key] = dataReturned.data[key]
        }
        this.storage.set("myCranixSettings", JSON.stringify(this.authService.settings));
        this.translateService.saveLanguage(this.authService.settings.lang);
        if (this.utilsService.actMdList) {
          this.utilsService.actMdList.ngOnInit();
        }
        this.authService.log("ToolbarComponent", "Settings was modified", this.authService.settings)
      }
    });
    (await modal).present();
    this.isPopoverOpen = false
  }

  reloadAllObjects() {
    this.objectService.okMessage(this.translateService.trans("Reloading all objects"))
    this.objectService.initialize(true)
    this.isPopoverOpen = false
  }

  openPopover(){
    this.isPopoverOpen = true;
  }
}
