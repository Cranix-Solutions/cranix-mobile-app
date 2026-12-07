import { Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { StorageService } from 'src/app/services/storage.service';
import { interval } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
//Own module
import { AuthenticationService } from 'src/app/services/auth.service';
import { LanguageService } from 'src/app/services/language.service';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { CrxTicketService } from 'src/app/services/crxticket.service';
import { UtilsService } from 'src/app/services/utils.service';
import { Settings } from 'src/app/shared/models/server-models';
import { Ticket } from 'src/app/shared/models/cephalix-data-model';
import { Router } from '@angular/router';
import { UiService } from 'src/app/ui/ui.service';
import { PlatformService } from 'src/app/ui/platform.service';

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

  @Input() title: string;
  constructor(
    public authService: AuthenticationService,
    private http: HttpClient,
    public storage: StorageService,
    public translateService: LanguageService,
    public objectService: GenericObjectService,
    public crxTicketService: CrxTicketService,
    public route: Router,
    public utilsService: UtilsService,
    public uiService: UiService,
    public platform: PlatformService,
  ) {
    this.fullName = authService.session.fullName;
    this.roomName = authService.session.roomName;
    this.instituteName = authService.session.instituteName;
    this.ticketUrl = this.utilsService.hostName() + "/tickets/status/RN";
    this.responseUrl = this.utilsService.hostName() + "/support/W"
  }

  ngOnDestroy() {
    console.log("Toolbar closed")
    this.isPopoverOpen = false
    this.alive = false;
  }
  ngAfterViewInit() {
    console.log("Toolbar initialized")
    if(this.authService.isAllowed('ticket.manage')){
      this.countTickets();
      interval(30000).pipe(takeWhile(() => this.alive)).subscribe((func => {
        this.countTickets();
      }))
    }
    if(this.authService.isAllowed('cephalix.support')){
      this.countResponses();
      interval(30000).pipe(takeWhile(() => this.alive)).subscribe((func => {
        this.countResponses();
      }))
    }
    if(this.authService.isOneOfAllowed(['crxticket.use','crxticket.worker','crxticket.manager'])){
      this.countCrxTickets();
      interval(30000).pipe(takeWhile(() => this.alive)).subscribe((func => {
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
  get self(): CranixToolbarComponent {
    return this;
  }

  async logOut() {
    this.isPopoverOpen = false;
    const confirmed = await this.uiService.confirm(
      this.translateService.trans('Confirm!'),
      this.translateService.trans('Do you realy want to logout?')
    );
    if (confirmed) {
      this.authService.logout();
    }
  }

  async retirectToSettings(ev?: Event) {
    this.isPopoverOpen = false;
    const settings: Settings = { ...this.authService.settings };
    if (!this.platform.isMobile()) {
      delete (settings as any).lineProPageMD;
      delete (settings as any).labelPlacement;
    } else {
      delete (settings as any).agGridThema;
      delete (settings as any).rowMultiSelectWithClick;
      delete (settings as any).checkboxSelection;
      delete (settings as any).headerCheckboxSelection;
    }
    settings.lang = this.translateService.language.toUpperCase();
    const result = await this.uiService.openSettings(settings);
    if (result) {
      for (let key of Object.getOwnPropertyNames(result)) {
        this.authService.settings[key] = result[key];
      }
      this.storage.set("myCranixSettings", this.authService.settings);
      this.translateService.saveLanguage(this.authService.settings.lang);
      if (this.utilsService.actMdList) {
        this.utilsService.actMdList.ngOnInit();
      }
      this.authService.log("ToolbarComponent", "Settings was modified", this.authService.settings);
    }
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
