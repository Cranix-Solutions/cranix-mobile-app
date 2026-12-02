import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ModalController } from '@ionic/angular/lazy';
import { Router } from '@angular/router';


//own modules
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { Ticket } from 'src/app/shared/models/cephalix-data-model'
import { AuthenticationService } from 'src/app/services/auth.service';
import { CephalixService } from 'src/app/services/cephalix.service';
import { SupportRequest } from 'src/app/shared/models/data-model';
import { CreateSupport } from 'src/app/shared/actions/create-support/create-support-page';

@Component({
  standalone: false,
  selector: 'cranix-tickets',
  templateUrl: './tickets.page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./tickets.page.scss'],
})
export class TicketsPage {
  context;
  alive: boolean;
  new: boolean = false;
  wait: boolean = false;
  responded: boolean = false;
  closed: boolean = false;
  isTicketStateOpen: boolean = false;
  reload: boolean = false;

  constructor(
    public authService: AuthenticationService,
    public cephalixService: CephalixService,
    public objectService: GenericObjectService,
    public modalCtrl: ModalController,
    private route: Router
  ) {
    this.context = { componentParent: this };
  }

  async redirectToEdit(ticket: Ticket) {
    if (ticket) {
      this.route.navigate(['/pages/cephalix/tickets/' + ticket.id]);
    } else {
      var mySupport = new SupportRequest();
      mySupport.regcode = "Select Institute";
      const modal = await this.modalCtrl.create({
        component: CreateSupport,
        cssClass: 'big-modal',
        componentProps: {
          support: mySupport,
        },
        animated: true,
        showBackdrop: true
      });
      (await modal).present().then(
        (val) => this.objectService.getAllObject('ticket')
      );
    }
  }

  readTicketsByState(){
    this.reload = false;
    var state = ""
    if( this.new ) { state += "N"}
    if( this.wait ) { state += "W"}
    if( this.responded ) { state += "R"}
    if( this.closed ) { state += "D"}
    this.cephalixService.getTicketsByState(state).subscribe(
      (val) => {
        this.isTicketStateOpen = false;
        this.objectService.allObjects['ticket'] = val;
        this.reload = true;
      }
    )
  }
}
