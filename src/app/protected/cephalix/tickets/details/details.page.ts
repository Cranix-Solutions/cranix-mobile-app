import { Component, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
//own
import { Ticket, Article, Institute, Customer } from 'src/app/shared/models/cephalix-data-model';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { CephalixService } from 'src/app/services/cephalix.service';
import { AlertController, IonContent } from '@ionic/angular/lazy';
import { User } from 'src/app/shared/models/data-model';
import { AuthenticationService } from 'src/app/services/auth.service';
import { WindowRef } from 'src/app/shared/models/ohters';
import { LanguageService } from 'src/app/services/language.service';
import { LoadingService } from 'src/app/services/loading.service';

@Component({
  standalone: false,
  selector: 'cranix-details',
  templateUrl: './details.page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./details.page.scss'],
})
export class DetailsPage implements OnInit, OnDestroy {
  ticketId: number;
  ticket: Ticket;
  articles: Article[] = [new Article()];
  institute: Institute;
  customer: Customer
  articleOpen = {};
  ticketCreator: User;
  workers: User[];
  devices: string[] = [];
  rooms: string[] = [];
  nativeWindow: any
  isOpenMergeTicketModal: boolean = false;
  tickets: Ticket[];
  newText: string = "";
  recipient: string = "";
  answerFiles = [];
  answerAttachment: string = "";
  answerAttachmentName: string = "";

  @ViewChild(IonContent) content: IonContent;

  constructor(
    public authService: AuthenticationService,
    public router: Router,
    public objectService: GenericObjectService,
    private alertController: AlertController,
    private cephalixService: CephalixService,
    private languageS: LanguageService,
    private route: ActivatedRoute,
    private win: WindowRef,
    private loadingService: LoadingService
  ) {
    this.nativeWindow = win.getNativeWindow();
    this.ticketId = this.route.snapshot.params.id;
    console.log("Ticket details constructor called", this.ticketId)
  }

  ngOnInit() {
    console.log("Ticket details ngOnInit called", this.ticketId)
    this.prefillAnswer();
    this.cephalixService.getTicketById(this.ticketId).subscribe({
      next: (val) => {
        console.log("getTicketById was called", this.ticketId)
        this.workers = this.objectService.allObjects['user'].filter(o => o.role == 'sysadmins').sort((a, b) => a.fullName > b.fullName ? 0 : 1);
        this.ticket = val;
	this.recipient = this.ticket.email;
        this.ticketCreator = this.objectService.getObjectById('user', this.ticket.creatorId);
        this.institute = this.objectService.getObjectById('institute', this.ticket.cephalixInstituteId);
        this.customer = this.objectService.getObjectById('customer', this.ticket.cephalixCustomerId);
        this.readCranixObjects();
        this.readArcticles();
      },
      error: (err) => { console.log(err) },
      complete: () => { }
    })
  }

  public ngAfterViewInit() {
    while (document.getElementsByTagName('mat-tooltip-component').length > 0) { document.getElementsByTagName('mat-tooltip-component')[0].remove(); }
  }

  prefillAnswer() {
    this.newText = "Hallo,<br><br>Viele Grüße<br>Cranix-Solutions-Support-Team<br><br>";
  }

  scrollToEnd() {
    setTimeout(() => {
      if (this.content) {
        this.content.scrollToBottom(300);
      }
    }, 200);
  }

  public readArcticles() {
    this.articles = [];
    this.cephalixService.getArticklesOfTicket(this.ticketId).subscribe(
      (val) => {
        this.articles = val
        this.scrollToEnd();
      }
    );
  }

  /**
   * The ticket only stores the ids of the CRANIX devices and rooms.
   * The human readable names are resolved from the institute.
   */
  public readCranixObjects() {
    if (!this.ticket || !this.institute || !this.institute.id) {
      return;
    }
    let deviceIds = this.ticket.cranixDeviceIds || [];
    let roomIds = this.ticket.cranixRoomIds || [];
    if (deviceIds.length > 0) {
      this.cephalixService.getObjectsFromInstitute(this.institute.id, 'device').subscribe({
        next: (val) => {
          this.devices = (val || []).filter(d => deviceIds.indexOf(d.id) > -1).map(d => d.name);
        },
        error: (err) => { console.log(err) }
      })
    }
    if (roomIds.length > 0) {
      this.cephalixService.getObjectsFromInstitute(this.institute.id, 'room').subscribe({
        next: (val) => {
          this.rooms = (val || []).filter(r => roomIds.indexOf(r.id) > -1).map(r => r.name);
        },
        error: (err) => { console.log(err) }
      })
    }
  }

  onFilesAdded(event, modal) {
    this.answerFiles = event.target.files;
    modal.dismiss();
  }

  addAttachment() {
    for (let file of this.answerFiles) {
      this.answerAttachmentName = file.name;
      let fileReader = new FileReader();
      fileReader.onload = (e) => {
        let index = e.target.result.toString().indexOf("base64,") + 7;
        this.answerAttachment = e.target.result.toString().substring(index);
      }
      fileReader.readAsDataURL(file);
    }
  }

  async sendArticle() {
    if (!await this.loadingService.show()) {
      return;
    }
    let article = new Article();
    article.recipient = this.recipient;
    article.articleType = 'O';
    article.text = this.newText;
    article.attachment = this.answerAttachment;
    article.attachmentName = this.answerAttachmentName;
    this.cephalixService.addArticleToTicket(article, this.ticket.id).subscribe({
      next: async (val) => {
        await this.loadingService.hide();
        this.objectService.responseMessage(val);
        if (val.code == "OK") {
          this.answerAttachment = "";
          this.answerAttachmentName = "";
          this.answerFiles = [];
          this.prefillAnswer();
          this.readArcticles();
          this.objectService.getAllObject('ticket');
        }
      },
      error: async (err) => {
        await this.loadingService.hide();
        this.objectService.errorMessage(err);
      }
    })
  }

  ngOnDestroy() {
    this.loadingService.hide();
  }

  public assigneTicketToMe() {
    this.ticket.creatorId = this.authService.session.userId;
    this.ticketCreator.fullName = this.authService.session.fullName;
    this.ticketCreator.id = this.authService.session.userId;
    this.cephalixService.modifyTicket(this.ticket).subscribe({
      next: (val) => {
        this.objectService.responseMessage(val);
        this.objectService.getAllObject('ticket');
      },
      error: (err) => {
        this.objectService.errorMessage(err)
      }
    })
  }

  public setCreator() {
    this.ticket.creatorId = this.ticketCreator.id
    this.cephalixService.modifyTicket(this.ticket).subscribe({
      next: (val) => {
        this.objectService.responseMessage(val);
        this.objectService.getAllObject('ticket');
      },
      error: (err) => {
        this.objectService.errorMessage(err)
      }
    })
  }

  public filterTickets(){
    let filter = ""
    if(document.getElementById('crxSearchFilter')){
      filter = (<HTMLInputElement>document.getElementById('crxSearchFilter')).value.toLowerCase();
    }
    let tmp = []
    let found: boolean = false
    let myFilter = filter.toLowerCase().split(" ");
    for( let ticket of this.objectService.allObjects['ticket']){
      if(ticket.id == this.ticketId) {
        continue
      }
      found = true
      for(let f of myFilter){
        if(! ( ticket.title.toLowerCase().indexOf(f) > -1 || ticket.fullName.toLowerCase().indexOf(f) > -1 || ticket.email.toLowerCase().indexOf(f) > -1 )){
          found = false
          break
        }
      }
      if(found){
        tmp.push(ticket)
      }
    }
    this.tickets = tmp;
  }

  public closeMergeTicket(modal){
    this.isOpenMergeTicketModal = false;
    modal.dismiss()
  }
  public openMergeTicket(){
    this.filterTickets()
    this.isOpenMergeTicketModal = true
  }
  async presentMergeAlert(ticket: Ticket, modal) {
    const alert = await this.alertController.create({
      header: this.languageS.trans('Confirm!'),
      subHeader: this.languageS.trans('Do you realy want to merge these tickets? You can not undo this.'),
      message: this.ticket.title + " ==> " + ticket.title,
      buttons: [
        {
          text: this.languageS.trans('Cancel'),
          role: 'cancel',
        }, {
          text: 'OK',
          handler: () => {
            this.mergeTickets(ticket.id, modal)
          }
        }
      ]
    });

    await alert.present();
  }
  public mergeTickets(toTicketId: number, modal) {
    this.cephalixService.mergeTickets(this.ticketId, toTicketId).subscribe(
      (val) => {
        this.objectService.responseMessage(val)
        modal.dismiss();
        this.isOpenMergeTicketModal = true
        this.objectService.getAllObject('ticket');
        this.router.navigate([`/pages/cephalix/tickets/${toTicketId}`])
      }
    )
  }
  public deleteArticle(article: Article) {
    let sub = this.cephalixService.deleteArticle(article.id).subscribe(
      (val) => {
        this.objectService.responseMessage(val)
        if (val.code == "OK") {
          this.readArcticles();
        }
      },
      (err) => { this.objectService.errorMessage(err) },
      () => { sub.unsubscribe() })
  }
  public setSeenOnArticle(article: Article) {
    let sub = this.cephalixService.setSeenOnArticle(article.id).subscribe(
      (val) => {
        this.objectService.responseMessage(val)
        if (val.code == "OK") {
          this.readArcticles();
        }
      },
      (err) => { this.objectService.errorMessage(err) },
      () => { sub.unsubscribe() })
  }

  public async setInstitute() {
    if (!await this.loadingService.show()) { return; }
    this.cephalixService.setInstituteForTicket(this.ticketId, this.institute.id).subscribe({
      next: async (val) => {
        await this.loadingService.hide();
        this.objectService.responseMessage(val)
        this.objectService.getAllObject('ticket');
      },
      error: async (err) => {
        await this.loadingService.hide();
        this.objectService.errorMessage(err);
      }
    })
  }

  public async setCustomer() {
    if (!await this.loadingService.show()) { return; }
    console.log(this.customer)
    this.cephalixService.setCustomerForTicket(this.ticketId, this.customer.id).subscribe({
      next: async (val) => {
        await this.loadingService.hide();
        this.objectService.responseMessage(val)
        this.objectService.getAllObject('ticket');
      },
      error: async (err) => {
        await this.loadingService.hide();
        this.objectService.errorMessage(err);
      }
    })
  }
  toggleArticle(id) {
    if (this.articleOpen[id]) {
      (<HTMLInputElement>document.getElementById("article" + id)).style.height = "50px"
      this.articleOpen[id] = false
    } else {
      (<HTMLInputElement>document.getElementById("article" + id)).style.height = "100%"
      this.articleOpen[id] = true
    }
  }

  public routeToInstitute(event) {
    event.stopPropagation();
    var hostname = window.location.hostname;
    var protocol = window.location.protocol;
    var port = window.location.port;
    let sub = this.cephalixService.getInstituteToken(this.institute.id)
      .subscribe({
        next: (res) => {
          console.log("Get token from:" + this.institute.uuid)
          console.log(res);
          if (res) {
            sessionStorage.setItem('shortName', this.institute.uuid);
            sessionStorage.setItem('instituteName', this.institute.name);
            sessionStorage.setItem('cephalix_token', res);
            if (port) {
              this.nativeWindow.open(`${protocol}//${hostname}:${port}`);
              sessionStorage.removeItem('shortName');
            } else {
              this.nativeWindow.open(`${protocol}//${hostname}`);
              sessionStorage.removeItem('shortName');
            }
          }
        },
        error: (err) => { console.log(err) },
        complete: () => { sub.unsubscribe() }
      })
  }

  isHTML(s: string) {
    //var htmlRegex = new RegExp("<([A-Za-z][A-Za-z0-9]*)\b[^>]*>(.*?)</\1>");
    var htmlRegex = new RegExp("<([A-Za-z][A-Za-z0-9]*)>");
    return htmlRegex.test(s);
  }
}
