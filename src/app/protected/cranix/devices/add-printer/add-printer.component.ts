import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
//own stuff
import { PrintersService } from 'src/app/services/printers.service';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { RoomsService } from 'src/app/services/rooms.service';
import { Printer, Room, Device } from 'src/app/shared/models/data-model';
import { ModalController } from '@ionic/angular/lazy';
import { LanguageService } from 'src/app/services/language.service';
import { AuthenticationService } from 'src/app/services/auth.service';
import { LoadingService } from 'src/app/services/loading.service';

@Component({
  standalone: false,
    selector: 'cranix-add-printer',
  templateUrl: './add-printer.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./add-printer.component.scss'],
})
export class AddPrinterComponent implements OnInit {

  ipAdresses: string[] = [];
  printerNames = {};
  room: Room;
  name: string = "";
  printer: Printer = new Printer();
  driverFile;
  model = { id: "", name: "" };
  models = {};
  manufacturer = { id: "", name: "" };
  manufacturers = [];
  submitted = false;
  printerDevices: Device[] = [];
  roomsToSelect: Room[] = [];
  originalModel = "";
  originalMac = "";

  @Input() action;
  @Input() object: Printer;
  constructor(
    public authService: AuthenticationService,
    public printersService: PrintersService,
    public languageS: LanguageService,
    public modalCtrl: ModalController,
    public objectService: GenericObjectService,
    public roomService: RoomsService,
    private loadingService: LoadingService
  ) { }

  ngOnInit() {
    console.log(this.object)
    this.printersService.getDrivers().subscribe(
      (val) => {
        console.log(val)
        for (let man of Object.keys(val).sort()) {
          this.manufacturers.push({ id: man, name: man })
          this.models[man] = []
          for (let mod of val[man]) {
            if(this.action == 'modify' && this.object.model == mod) {
              this.manufacturer = { id: man , name: man}
            }
            this.models[man].push({ id: mod, name: mod })
          }
        }
    })
    switch (this.action) {
      case 'queue':
        this.printersService.getPrinterDevices().subscribe(
          (val) => {
            this.printerDevices = val
            this.printerDevices.sort(this.objectService.sortByName);
          }
        )
        break;
      case 'add':
        this.roomService.getRoomsToRegister().subscribe(
          (val) => { this.roomsToSelect = val; }
        )
        break;
      case 'modify':
        this.printer = this.object;
        this.originalModel = this.printer.model
        this.originalMac = this.printer.mac
        this.model = { id: this.originalModel, name: this.originalModel }
    }
  }

  public ngAfterViewInit() {
    while (document.getElementsByTagName('mat-tooltip-component').length > 0) { document.getElementsByTagName('mat-tooltip-component')[0].remove(); }
  }

  initValues(id: number) {
    this.printer = new Printer();
    if (id) {
      this.authService.log(id);
      this.ipAdresses = [];
      this.printerNames = {};
      this.roomService.getAvailiableIPs(id).subscribe(
        (val) => {
          for (let a of val) {
            let b = a.split(" ");
            this.ipAdresses.push(b[0]);
            this.printerNames[b[0]] = b[1];
          }
        }
      )
      this.room = this.objectService.getObjectById('room', id);
      this.authService.log(this.room);
      this.printer.roomId = this.room.id;

      //this.model = { id: this.printer.model, name: this.printer.model }
    }
  }

  deletePrinter(){
    this.objectService.deleteObjectDialog(this.printer,'printer','')
    this.modalCtrl.dismiss()
  }
  async addModify() {
    console.log(this.printer)
    this.submitted = true;
    let formData: FormData = new FormData();
    this.printer.model = this.model.name
    if (this.driverFile) {
      formData.append('file', this.driverFile, this.driverFile.name);
    } else if (this.model) {
      formData.append('model', this.model.name);
    } else if (this.action != 'modify') {
      this.objectService.errorMessage(
        this.languageS.trans('You have to set either the model of the printer or upload a ppd driver file.')
      );
      return;
    }
    formData.append('name', this.printer.name);
    switch (this.action) {
      case 'add': {
        formData.append('ip', this.printer.ip);
        formData.append('mac', this.printer.mac);
        formData.append('roomId', this.printer.roomId.toString());
        formData.append('windowsDriver', "true");
        if (!await this.loadingService.show()) { return; }
        let subs = this.printersService.add(formData).subscribe({
          next: async (val) => {
            await this.loadingService.hide();
            this.objectService.responseMessage(val);
            if (val.code == "OK") {
              this.modalCtrl.dismiss();
            }
            this.submitted = false;
          },
          error: async (err) => {
            await this.loadingService.hide();
            this.objectService.errorMessage("ServerError" + err);
            this.authService.log(err);
            this.submitted = false;
          },
          complete: () => {
            subs.unsubscribe();
            this.objectService.getAllObject('device');
            this.objectService.getAllObject('printer');
          }
        })
        break
      }
      case 'queue': {
        formData.append('deviceId', this.printer.deviceId.toString());
        formData.append('windowsDriver', "true");
        if (!await this.loadingService.show()) { return; }
        let subs = this.printersService.addQueue(formData).subscribe({
          next: async (val) => {
            await this.loadingService.hide();
            this.objectService.responseMessage(val);
            if (val.code == "OK") {
              this.modalCtrl.dismiss();
            }
            this.submitted = false;
          },
          error: async (err) => {
            await this.loadingService.hide();
            this.objectService.errorMessage("ServerError" + err);
            this.authService.log(err);
            this.submitted = false;
          },
          complete: () => {
            subs.unsubscribe();
            this.objectService.getAllObject('printer');
          }
        })
        break
      }
      case 'modify': {
        console.log(formData.has('file'), this.originalModel, this.printer.model,  this.printer.mac)
        if (formData.has('file') || this.originalModel != this.printer.model || this.originalMac != this.printer.mac) {
          if (!await this.loadingService.show()) { return; }
          let subs3 = this.printersService.setDriver(this.printer.id, formData).subscribe({
            next: async (val) => {
              await this.loadingService.hide();
              this.objectService.responseMessage(val);
              if (val.code == "OK") {
                this.objectService.getAllObject('printer');
                this.modalCtrl.dismiss();
              }
              this.submitted = false;
            },
            error: async (err) => {
              await this.loadingService.hide();
              this.submitted = false;
              console.log(err)
            },
            complete: () => { subs3.unsubscribe() }
          });
        }
        break
      }
    }
  }

  roomChanged(room: Room) {
    this.printer.roomId = room.id;
    this.initValues(room.id);
  }
  handleFileInput(ev) {
    this.driverFile = ev.target.files.item(0);
  }
  manufacturerChanged(ev) {
    this.printer.model = "";
  }
}
