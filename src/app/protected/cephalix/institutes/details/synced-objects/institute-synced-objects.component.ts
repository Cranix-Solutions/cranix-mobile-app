import { Component, ChangeDetectionStrategy } from '@angular/core';

//Own stuff
import { AuthenticationService } from 'src/app/services/auth.service';
import { CephalixService } from 'src/app/services/cephalix.service';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { LoadingService } from 'src/app/services/loading.service';
import { Institute, SynchronizedObject } from 'src/app/shared/models/cephalix-data-model';

@Component({
  standalone: false,
    selector: 'cranix-institute-synced-objects',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './institute-synced-objects.component.html'
})
export class InstituteSyncedObjectsComponent {

  context;
  defaultColDef = {
    resizable: true,
    sortable: true,
    hide: false
  };
  columnDefs = [];
  memberSelection: SynchronizedObject[] = [];
  memberData: SynchronizedObject[] = [];
  modules = [];
  institute;
  segment = "to";
  hwconfs = {};
  syncedObjects: SynchronizedObject[] = [];

  constructor(
    public authService: AuthenticationService,
    public cephalixService: CephalixService,
    public objectService: GenericObjectService,
    private loadingService: LoadingService
  ) {
    this.institute = <Institute>this.objectService.selectedObject;
    this.readMembers();
  }

  onMemberFilterChanged() {
    let filter = (<HTMLInputElement>document.getElementById("memberFilter")).value.toLowerCase();
  }

  readMembers() {
    switch (this.segment) {
      case 'to': {
        let subM = this.cephalixService.getSynchronizedObjects(this.institute.id).subscribe({
          next: (val) => {
            console.log("readMembers to " + val.length + "object read")
            this.memberData = val;
            this.syncedObjects = val;
          },
          error: (err) => { this.authService.log(err) },
          complete: () => { subM.unsubscribe() }
        });
        break;
      }
      case 'from': {
        this.cephalixService.getSynchronizedObjects(this.institute.id).subscribe({
          next: (val) => {
            console.log("readMembers to " + val.length + "object read")
            this.memberData = val;
            this.syncedObjects = val;
            this.cephalixService.getObjectsFromInstitute(this.institute.id, 'hwconf').subscribe({
              next: (val) => {
                this.memberData = []
                console.log("readMembers from " + val.length + "object read")
                var i = 0;
                for (let obj of val) {
                  this.hwconfs[obj.id] = obj;
                  this.memberData.push(this.isSynced(obj, 'hwconf'))
                }
                console.log(this.memberData)
              }
            })
          }
        });
        break;
      }
    }
  }
  segmentChanged(event) {
    this.segment = event.detail.value;
    this.readMembers();
  }

  isSynced(obj, objectType) {
    for (let tmp of this.syncedObjects) {
      if (tmp.objectType == objectType && tmp.cranixId == obj.id) {
        console.log(tmp)
        return tmp
      }
    }
    return {
      id: obj.id,
      objectType: 'hwconf',
      objectName: obj.name,
      lastSync: 0,
      instituteId: this.institute.id,
      cephalixId: 0,
      cranixId: obj.id,
      syncRunning: false
    }
  }
  async getHWconfFromInstitute(hwconfId: number) {
    if (!await this.loadingService.show()) { return; }
    this.cephalixService.getHWconfFromInstitute(this.institute.id, hwconfId, this.hwconfs[hwconfId]).subscribe({
      next: async (val) => {
        await this.loadingService.hide();
        this.objectService.responseMessage(val)
        this.readMembers()
      },
      error: async (err) => {
        await this.loadingService.hide();
        this.objectService.errorMessage(err);
      }
    })
  }
  async syncHWconfFromInstitute(mapping: SynchronizedObject) {
    if (!await this.loadingService.show()) { return; }
    this.cephalixService.syncHWconfFromInstitute(this.institute.id, mapping).subscribe({
      next: async (val) => {
        await this.loadingService.hide();
        this.objectService.responseMessage(val)
        this.readMembers()
      },
      error: async (err) => {
        await this.loadingService.hide();
        this.objectService.errorMessage(err)
      }
    })
  }
  async syncObjectToInstitute(mapping: SynchronizedObject) {
    if (!await this.loadingService.show()) { return; }
    this.cephalixService.putObjectToInstitute(this.institute.id, mapping.objectType, mapping.cephalixId).subscribe({
      next: async (val) => {
        await this.loadingService.hide();
        this.objectService.responseMessage(val)
        this.readMembers()
      },
      error: async (err) => {
        await this.loadingService.hide();
        this.objectService.errorMessage(err)
      }
    })
  }
  stopSyncing(mappingId){
    this.cephalixService.stopSynching(mappingId,this.segment).subscribe(
      (val) => {
        this.objectService.responseMessage(val)
        this.readMembers()
      }
    )
  }
}
