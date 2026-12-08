import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { DHCPOptions, DHCPStatements } from './dhcp-constants';
import { CrxConfig } from 'src/app/shared/models/data-model';
import { UtilsService } from 'src/app/services/utils.service';
import { AuthenticationService } from 'src/app/services/auth.service';
import { HttpClient } from '@angular/common/http';
import { ServerResponse } from '../../models/server-models';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { LoadingService } from 'src/app/services/loading.service';
import { ModalController } from '@ionic/angular/lazy';

@Component({
  standalone: false,
    selector: 'cranix-manage-dhcp',
  templateUrl: './manage-dhcp.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./manage-dhcp.component.scss'],
})
export class ManageDhcpComponent implements OnInit {

  myDHCP:       CrxConfig[];
  url:          string;
  selectedDHCP: any;
  newValue:     string = "";
  dhcpOptions:  any[]  = [];
  @Input() object: any;
  @Input() objectType: string;

  constructor(
    private utilsService: UtilsService,
    private http: HttpClient,
    private objectService: GenericObjectService,
    private loadingService: LoadingService,
    public authService: AuthenticationService,
    public  modalController: ModalController
  ) {
    let id = 0;
    for( let value of DHCPOptions ) {
        this.dhcpOptions.push({"id":id,"type":"dhcpOptions","name":value})
        id++;
    }
    for( let value of DHCPStatements ) {
      this.dhcpOptions.push({"id":id, "type":"dhcpStatements","name":value})
      id++;
  }
   }

  ngOnInit() {
    let hostname = this.utilsService.hostName();
    this.url     = hostname + `/${this.objectType}s/${this.object.id}/dhcp`
    this.getDHCP();
    
  }


  getDHCP() {
    let subs = this.http.get<CrxConfig[]>(this.url, { headers: this.authService.headers }).subscribe(
      (val) => { this.myDHCP = val },
      (err) => { console.error(err); },
      () => { subs.unsubscribe(); }
    )
  }

  async addDHCP() {
    let tmp = new CrxConfig();
    tmp.keyword    = this.selectedDHCP.type;
    tmp.value      = this.selectedDHCP.name +" " +this.newValue;
    tmp.objectType = this.objectType;
    tmp.objectId   = this.object.id;
    tmp.id = 0;
    console.log(tmp)
    if (!await this.loadingService.show()) { return; }
    let subs = this.http.post<ServerResponse>(this.url, tmp, { headers: this.authService.headers }).subscribe(
      async (val) => {
        await this.loadingService.hide();
        this.objectService.responseMessage(val)
      },
      async (err) => {
        await this.loadingService.hide();
        console.log(err)
      },
      () => { 
        this.getDHCP()
        subs.unsubscribe()}
    )
  }


  async deletDHCP(id: number) {
    let myUrl = `${this.url}/${id}`;
    if (!await this.loadingService.show()) { return; }
    let subs = this.http.delete<ServerResponse>( myUrl, { headers: this.authService.headers }).subscribe(
      async (val) => {
        await this.loadingService.hide();
        this.objectService.responseMessage(val)
      },
      async (err) => {
        await this.loadingService.hide();
        console.error(err);
      },
      () => { 
        this.getDHCP()
        subs.unsubscribe(); }
    )
  }
}
