import { Component, Input, OnChanges, OnInit, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { AuthenticationService } from 'src/app/services/auth.service';
import { CrxObjectService } from 'src/app/services/crx-object-service';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { LanguageService } from 'src/app/services/language.service';
import { UtilsService } from 'src/app/services/utils.service';
import { GridApi } from 'ag-grid-community';
import type { ColDef, GridOptions, SelectionColumnDef } from 'ag-grid-community';
import { ActionBTNRenderer } from 'src/app/pipes/ag-action-renderer';
import { CustomerActionRenderer } from 'src/app/pipes/ag-customer-action-renderer';
import { DeviceActionBTNRenderer } from 'src/app/pipes/ag-device-renderer'
import { GroupActionBTNRenderer } from 'src/app/pipes/ag-group-renderer'
import { InstituteActionCellRenderer } from 'src/app/pipes/ag-institute-action-renderer'
import { PrinterActionBTNRenderer } from 'src/app/pipes/ag-printer-renderer';
import { RoomActionBTNRenderer } from 'src/app/pipes/ag-room-renderer';
import { UserActionBTNRenderer } from 'src/app/pipes/ag-user-renderer';
import { ActionsComponent } from '../actions/actions.component';
import { ModalController, PopoverController } from '@ionic/angular/lazy';
import { SelectColumnsComponent } from 'src/app/shared/select-columns/select-columns.component';
import { hiddenColumns, getObjectKeys } from 'src/app/shared/models/constants';
import { YesNoBTNRenderer } from 'src/app/pipes/ag-yesno-renderer';
import { CranixNotesComponent } from '../cranix-notes/cranix-notes.component';
import { CranixImportComponent } from '../cranix-import/cranix-import.component';
import { EditBTNRenderer } from 'src/app/pipes/ag-edit-renderer';
import { UpdateRenderer } from 'src/app/pipes/ag-update-renderer';
import { SoftwareEditBTNRenderer } from 'src/app/pipes/ag-software-edit-renderer';
import { SoftwareService } from 'src/app/services/softwares.service';

@Component({
  standalone: false,
  selector: 'cranix-list',
  templateUrl: './cranix-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./cranix-list.component.scss'],
})
export class CranixListComponent implements OnInit, OnChanges {

  addToolTip: string = ""
  columnDefs: ColDef[] = []
  hiddenColumns = hiddenColumns;
  gridApi: GridApi;
  gridOptions: GridOptions = {
    defaultColDef: {
      cellDataType: false,
      flex: 1,
      hide: false,
      minWidth: 80,
      resizable: true,
      sortable: true,
      suppressHeaderMenuButton: true
    },
    rowSelection: {
      mode: 'multiRow',
      checkboxes: true,
      selectAll: 'filtered',
      headerCheckbox: true
    }
  }
  selectionColumnDef: SelectionColumnDef = {
    sortable: true,
    resizable: true,
    width: 50,
    minWidth: 50,
    maxWidth: 60,
    suppressHeaderMenuButton: false,
    pinned: 'left',
  };
  listContext: any;
  objectKeys: string[] = [];
  listFilterName: string = ""
  now: number = 0;
  noteUse: boolean = false;
  @Input({ required: true }) objectType: string;
  @Input() context;
  @Input() rowData;
  constructor(
    public authService: AuthenticationService,
    public crxObjectService: CrxObjectService,
    public languageService: LanguageService,
    public objectService: GenericObjectService,
    public modalCtrl: ModalController,
    private popoverCtrl: PopoverController,
    public route: Router,
    public softwareService: SoftwareService,
    private storage: Storage,
    public utilsService: UtilsService
  ) {
    console.log(this.context)
    this.listContext = { componentParent: this };
    this.authService.log("CranixMdListComponent constructor was called")
    this.utilsService.actMdList = this;
    this.noteUse = this.authService.isOneOfAllowed(['note.use', 'crxnote.use'])
  }

  async ngOnInit() {
    this.now = new Date().getTime();
    this.listFilterName = "filterFor" + this.objectType
    this.addToolTip = this.languageService.trans("Create a new " + this.objectType);
    let val = await this.storage.get(this.objectType + "_hidden_collums");
    let myArray = JSON.parse(val);
    this.hiddenColumns = myArray ? myArray : [...hiddenColumns];
    if (typeof this.rowData == "undefined") {
      while (!this.objectService.allObjects[this.objectType]) {
        await new Promise(f => setTimeout(f, 1000));
      }
    }
    if (this.objectType == '2fa') {
      this.hiddenColumns = this.hiddenColumns.filter((val) => val != 'creatorId')
      this.hiddenColumns.push('address')
    }
    if (this.objectType == 'ticket') {
      if (!this.authService.isAllowed('customer.manage')) {
        this.hiddenColumns.push('cephalixCustomerId')
      }
    }
    if (this.objectType == 'crxticket') {
      this.hiddenColumns = this.hiddenColumns.filter(c => c != 'creatorId' && c != 'assigneeId')
      this.hiddenColumns.push('creator', 'assignee', 'rooms', 'devices', 'printers', 'text', 'attachment', 'attachmentName')
    }
    this.objectKeys = getObjectKeys(this.objectType);
    this.createColumnDefs();
    console.log(this.context, this.objectType, this.objectKeys, this.columnDefs, this.gridOptions)
  }

  ngOnChanges(changes: SimpleChanges): void {
    console.log(changes)
    this.ngOnInit()
  }

  onGridReady(params) {
    this.gridApi = params.api;
    this.gridApi.sizeColumnsToFit();
  }
  createColumnDefs() {
    let columnDefs = [];
    var cellRenderer;
    var actionWidth = 100;;
    switch (this.objectType) {
      case 'customer': {
        cellRenderer = CustomerActionRenderer; break
      }
      case 'institute': {
        cellRenderer = InstituteActionCellRenderer; break
      }
      case 'education/group':
      case 'group': {
        cellRenderer = GroupActionBTNRenderer; actionWidth = 125; break
      }
      case 'education/user':
      case 'user': {
        cellRenderer = UserActionBTNRenderer; actionWidth = 125; break
      }
      case 'education/guestUser': {
        cellRenderer = EditBTNRenderer; break
      }
      case 'room': {
        cellRenderer = RoomActionBTNRenderer; actionWidth = 135; break
      }
      case 'device': {
        cellRenderer = DeviceActionBTNRenderer; actionWidth = 150; break
      }
      case 'printer': {
        cellRenderer = PrinterActionBTNRenderer; break
      }
      case 'package': {
        cellRenderer = SoftwareEditBTNRenderer; break
      }
      default: {
        cellRenderer = ActionBTNRenderer; break
      }
    }
    for (let key of this.objectKeys) {
      let col = {};
      col['field'] = key;
      col['headerName'] = this.languageService.trans(key);
      col['hide'] = (this.hiddenColumns.indexOf(key) != -1);
      switch (key) {
        case 'name':
        case 'roomName':
        case 'title':
        case 'uid': {
          col['width'] = 200;
          col['suppressSizeToFit'] = true;
          col['pinned'] = 'left';
          col['flex'] = '1';
          col['colId'] = '1';
          col['suppressRowClickSelection'] = true;
          col['cellStyle'] = params => this.mayEditObject(params.data) ?
            { cursor: 'pointer', backgroundColor: 'lightgrey', fontStyle: 'italic' } : {};
            //{ cursor: 'pointer', color: 'white', backgroundColor: 'var(--ion-color-primary)', fontStyle: 'italic' } : {};
          col['onCellClicked'] = params => this.onIdentifierClicked(params);
          columnDefs.push(col);
          columnDefs.push({
            field: 'actions',
            headerName: "",
            width: actionWidth,
            pinned: 'left',
            cellRenderer: cellRenderer
          });
          continue;
        }
        case 'moday': case 'tuesday': case 'wednesday': case 'thursday': case 'friday': case 'saturday': case 'sunday':
        case 'holiday': case 'apply_default':
        case 'direct': case 'login': case 'portal': case 'printing': case 'proxy':
        case 'ignoreNetbios': case 'released':
        case 'createAdHocRoom': case 'privateGroup': case 'studentsOnly': {
          col['cellRenderer'] = YesNoBTNRenderer;
          col['resizable'] = false
          col['maxWidth'] = 100
          col['minWidth'] = 100
          break
        }
        case 'created': {
          col['minWidth'] = 150;
          col['valueFormatter'] = params => {
            try {
              return new Date(params.value).toISOString().substring(0, 16);
            } catch {
              return ""
            }
          }
          if (this.objectType === 'institutestatus') {
            col['cellStyle'] = function (params) {
              if (params.context.componentParent.now - params.data.created > 36000000) {
                return { 'background-color': 'red' }
              }
              return { 'background-color': '#2dd36f' }
            }
          }
          break;
        }
        case 'modified':
        case 'validFrom': case 'validUntil':
        case 'lastUpdate':
        case 'start': case 'end':
        case 'startRegistration': case 'endRegistration':
          {
            col['valueFormatter'] = params => {
              try {
                return new Date(params.value).toISOString().substring(0, 16);
              } catch {
                return ""
              }
            }
            break
          }
        case 'cephalixCustomerId': {
          col['valueFormatter'] = params => params.context['componentParent'].objectService.idToName('customer', params.data.cephalixCustomerId); break;
        }
        case 'cephalixInstituteId': {
          col['valueFormatter'] = params => params.context['componentParent'].objectService.idToName('institute', params.data.cephalixInstituteId);
          if (this.objectType == 'institutestatus') {
            col['minWidth'] = 200;
            col['suppressSizeToFit'] = true;
            col['pinned'] = 'left';
            col['flex'] = '1';
            col['colId'] = '1';
            col['suppressRowClickSelection'] = true;
            col['cellStyle'] = params => this.mayEditObject(params.data) ?
              { cursor: 'pointer', color: 'var(--ion-color-primary)', textDecoration: 'underline' } : {};
            col['onCellClicked'] = params => this.onIdentifierClicked(params);
            columnDefs.push(col);
            continue;
          }
          break;
        }
        case 'errorMessages': {
          col['cellStyle'] = function (params) {
            if (params.value.startsWith("#W")) {
              return { 'background-color': 'yellow' }
            }
            if (params.value.startsWith("#E")) {
              return { 'background-color': 'red' }
            }
            if (params.value) {
              return { 'background-color': 'red' }
            }
            return { 'background-color': '#2dd36f' }
          }
          break
        }
        case 'creatorId': {
          col['valueFormatter'] = params => {
            if (params.data.creator) {
              return ((params.data.creator.givenName || '') + ' ' + (params.data.creator.surName || '')).trim() || params.data.creator.uid;
            }
            return params.context['componentParent'].objectService.idToName('user', params.data.creatorId);
          };
          break;
        }
        case 'assigneeId': {
          col['valueFormatter'] = params => {
            if (params.data.assignee) {
              return ((params.data.assignee.givenName || '') + ' ' + (params.data.assignee.surName || '')).trim() || params.data.assignee.uid;
            }
            if (!params.data.assigneeId) {
              return "";
            }
            return params.context['componentParent'].objectService.idToName('user', params.data.assigneeId);
          };
          break;
        }
        case 'groupId': {
          col['valueFormatter'] = params => params.context['componentParent'].objectService.idToName('group', params.data.groupId); break;
        }
        case 'groupType': {
          col['valueFormatter'] = params => params.context['componentParent'].languageService.trans(params.data.groupType); break;
        }
        case 'instituteType': {
          col['valueFormatter'] = params => params.context['componentParent'].languageService.trans(params.data.instituteType); break;
        }
        case 'hwconfId': {
          col['valueFormatter'] = params => params.context['componentParent'].objectService.idToName('hwconf', params.data.hwconfId); break;
        }
        case 'roomId': {
          col['valueFormatter'] = params => params.context['componentParent'].objectService.idToName('room', params.data.roomId); break;
        }
        case 'roomControl': {
          col['valueFormatter'] = params => params.context['componentParent'].languageService.trans(params.data.roomControl); break;
        }
        case 'role': {
          col['valueFormatter'] = params => params.context['componentParent'].languageService.trans(params.data.role); break;
        }
        case 'deviceIds': {
          col['valueFormatter'] = params => params.data.deviceIds ? params.data.deviceIds.length : 0; break;
        }
        case 'groupIds': {
          col['valueFormatter'] = params => params.data.groupIds ? params.data.groupIds.length : 0; break;
        }
        case 'hwconfIds': {
          col['valueFormatter'] = params => params.data.hwconfIds ? params.data.hwconfIds.length : 0; break;
        }
        case 'roomIds': {
          col['valueFormatter'] = params => params.data.roomIds ? params.data.roomIds.length : 0; break;
        }
        case 'userIds': {
          col['valueFormatter'] = params => params.data.userIds ? params.data.userIds.length : 0; break;
        }
        case 'availableUpdates': {
          col['resizable'] = false
          col['maxWidth'] = 60
          col['minWidth'] = 60
          col['cellRenderer'] = UpdateRenderer;
          break;
        }
        case 'homeUsage':
        case 'rootUsage':
        case 'srvUsage':
        case 'varUsage': {
          col['cellStyle'] = function (params) {
            if(params.value) {
            let result = params.value.split(" ");
            if( result ) {
               if (Number(result[1].replace('%', '')) > 80){
                   return { 'background-color': 'red' }
               }
            }
            }
            return { 'background-color': '#2dd36f' }
          }
          col['valueFormatter'] = function (params) {
            if(params.value){
            let result = params.value.split(" ");
            if( result ) {
               if (Number(result[1].replace('%', '')) > 80){
                   return result[1]
               }
               return result[0]
            }
            }
          }
          break;
        }
        case 'version': {
          if (this.objectType == 'package') {
            col['valueGetter'] = function (params) {
              if (params.data.softwareVersions && params.data.softwareVersions.length > 0) {
                return params.data.softwareVersions[0].version;
              } else {
                return ""
              }
            }
          }
          break;
        }
        case 'priority': {
          col['resizable'] = false
          col['maxWidth'] = 60
          col['minWidth'] = 60
          break;
        }
        case 'runningKernel': {
          col['resizable'] = false
          col['maxWidth'] = 60
          col['minWidth'] = 60
          col['cellStyle'] = function (params) {
            if (params.data.runningKernel) {
              let index = params.data.runningKernel.indexOf("-default");
              let run = params.data.runningKernel.substring(0, index);
              let inst = params.data.installedKernel.substring(0, index);
              if (run == inst) {
                 return { 'background-color': '#2dd36f' }
              }
              return { 'background-color': 'yellow' }
            }
	  }
          col['valueGetter'] = function (params) {
            if (params.data.runningKernel) {
              let index = params.data.runningKernel.indexOf("-default");
              let run = params.data.runningKernel.substring(0, index);
              let inst = params.data.installedKernel.substring(0, index);
              if (run == inst) {
                return "OK"
              } else {
                return "reboot"
              }
            }
            return "";
          }
          break;
        }
        case 'teachingSubject': {
          col['valueGetter'] = function (params) {
            if (params.data.teachingSubject && params.data.teachingSubject.name) {
              return params.data.teachingSubject.name
            }
          }
          break;
        }
        case 'ticketStatus': {
          col['resizable'] = false
          col['maxWidth'] = 60
          col['minWidth'] = 60
          col['cellStyle'] = params => params.data.ticketStatus == "N" ? { 'background-color': 'red' } :
            params.data.ticketStatus == "R" ? { 'background-color': 'orange' } :
              params.data.ticketStatus == "W" ? { 'background-color': 'green' } : { 'background-color': 'blue' }
          break
        }

      }
      columnDefs.push(col);
    }
    this.columnDefs = columnDefs;
    console.log(columnDefs)
  }

  onQuickFilterChanged() {
    let filter = (<HTMLInputElement>document.getElementById(this.listFilterName)).value.toLowerCase();
    this.gridApi.setGridOption('quickFilterText', filter);
  }

  selectionChanged() {
    this.objectService.selectedIds = []
    this.objectService.selectedObjects = this.gridApi.getSelectedRows();
    for (let o of this.objectService.selectedObjects) {
      this.objectService.selectedNames.push(o.name ? o.name : o.uid)
      this.objectService.selectedIds.push(o.id)
    }
  }

/*
  getSelection() {
    this.objectService.selectedIds = []
    for (let i = 0; i < this.gridApi.getSelectedRows().length; i++) {
      this.objectService.selectedIds.push(this.gridApi.getSelectedRows()[i].id);
    }
    this.objectService.selectedObjects = this.gridApi.getSelectedRows()
  }
*/

  redirectToAddInstitute() {
    let selection = this.gridApi.getSelectedRows();
    if (!selection) {
      this.objectService.selectObject();
      return;
    }
    this.context.componentParent.redirectToAddInstitute(selection[0])
  }

  addPrinter() {
    this.context.componentParent.addPrinter();
  }
  redirectToDelete = (object) => {
    this.objectService.deleteObjectDialog(object, this.objectType, '')
  }
  redirectToEdit = (object) => {
    this.context.componentParent.redirectToEdit(object)
  }

  mayEditObject(object): boolean {
    if (!object || !this.context || !this.context.componentParent || !this.context.componentParent.redirectToEdit) {
      return false;
    }
    switch (this.objectType) {
      case 'education/group':
      case 'group': {
        return this.context.componentParent.mayGroupEdit ||
          this.authService.session.userId == object.creatorId;
      }
      case 'printer': {
        return this.authService.isAllowed('printer.add');
      }
      case 'room': {
        return object.name != 'ANON_DHCP' && object.roomType != 'ANON_DHCP';
      }
      default: {
        return true;
      }
    }
  }

  onIdentifierClicked(params) {
    if (this.mayEditObject(params.data)) {
      this.redirectToEdit(params.data);
    }
  }
  reset = (object) => {
    this.context.componentParent.reset(object)
  }

  editInstitutes(object) {
    this.context.componentParent.editInstitutes(object)
  }

  async redirectToMembers(object) {
    this.context.componentParent.redirectToMembers(object);
  }
  redirectToShowMembers(object) {
    this.context.componentParent.redirectToShowMembers(object);
  }
  async redirectToGroups(object) {
    this.context.componentParent.redirectToGroups(object);
  }

  async setDhcp(object) {
    this.context.componentParent.setDhcp(object);
  }
  async setPrinters(object) {
    this.context.componentParent.setPrinters(object);
  }
  devices(object) {
    this.context.componentParent.devices(object);
  }

  async openActions(ev: any, object: any) {
    if (object) {
      this.objectService.selectedIds = [object.id]
      this.objectService.selectedObjects = [object]
    } else {
      if (this.objectService.selectedObjects.length == 0) {
        this.objectService.selectObject();
        return;
      }
    }
    const popover = await this.popoverCtrl.create({
      component: ActionsComponent,
      event: ev,
      componentProps: {
        objectType: this.objectType,
        objectIds: this.objectService.selectedIds,
        selection: this.objectService.selectedObjects,
        gridApi: this.gridApi
      },
      translucent: true,
      animated: true,
      showBackdrop: true
    });
    await popover.present();
  }

  /**
   * Whether the import of a list of objects is supported for this list and the
   * current user is allowed to do it.
   */
  canImport(): boolean {
    switch (this.objectType) {
      case 'group': return this.authService.isOneOfAllowed(['group.add', 'group.manage']);
      case 'room': return this.authService.isOneOfAllowed(['room.add', 'room.manage']);
      case 'device': return this.authService.isOneOfAllowed(['device.add', 'device.manage']);
      default: return false;
    }
  }

  async openImport() {
    const modal = await this.modalCtrl.create({
      component: CranixImportComponent,
      cssClass: 'medium-modal',
      componentProps: {
        objectType: this.objectType
      },
      animated: true,
      showBackdrop: true
    });
    modal.onDidDismiss().then((dataReturned) => {
      if (dataReturned.data) {
        this.authService.log("Objects were imported", dataReturned.data)
      }
    });
    (await modal).present();
  }

  async openCollums(ev: any) {
    const modal = await this.modalCtrl.create({
      component: SelectColumnsComponent,
      componentProps: {
        columns: this.objectKeys,
        selected: this.hiddenColumns,
        objectPath: this.objectType + "_hidden_collumns"
      },
      animated: true,
      backdropDismiss: false
    });
    modal.onDidDismiss().then((dataReturned) => {
      if (dataReturned.data) {
        this.hiddenColumns = (dataReturned.data);
        this.createColumnDefs();
      }
    });
    (await modal).present()
  }

  async openNote(object) {
    const modal = await this.modalCtrl.create({
      component: CranixNotesComponent,
      componentProps: {
        selectedObject: object,
        objectType: this.objectType
      },
      cssClass: 'big-modal'
    })
    modal.present();
  }

  onSelectionChanged() {
    this.objectService.selectedObjects = this.gridApi.getSelectedRows();
    this.objectService.selectedIds = []
    for (let obj of this.objectService.selectedObjects) {
      this.objectService.selectedIds.push(obj.id)
    }
  }
}
