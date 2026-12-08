import { Component, ChangeDetectionStrategy } from '@angular/core';

//Own stuff
import { AuthenticationService } from 'src/app/services/auth.service';
import { CephalixService } from 'src/app/services/cephalix.service';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { LoadingService } from 'src/app/services/loading.service';
import { forkJoin } from 'rxjs';

@Component({
  standalone: false,
  selector: 'cranix-institutes-sync-objects',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './institutes-sync-objects.component.html'
})
export class InstitutesSyncObjectsComponent {

  context;
  segment = "user";
  memberData = {};
  objectsToSync: string[] = [];
  selectedObjects: any[] = []
  items: any[]
  institute;
  icon = {
    'user': 'person',
    'group': 'people',
    'hwconf':'file-tray-stacked',
    'software':'software',
    'faq':'information-circle'
  }
  constructor(
    public authService: AuthenticationService,
    public cephalixService: CephalixService,
    public objectService: GenericObjectService,
    private loadingService: LoadingService
  ) {
    this.context = { componentParent: this };
    this.readMembers();
  }

  segmentChanged(event) {
    this.items = null
    this.segment = event.detail.value;
    console.log(this.segment)
    this.items = this.memberData[this.segment]
  }
  readMembers() {
    let subM = this.cephalixService.getObjectsToSynchronize().subscribe(
      (val) => {
        var i = 0
        let tmp = {}
        for (let obj of val) {
          let objectType = obj.objectType.toLowerCase()
          if (this.objectsToSync.indexOf(objectType) == -1) {
            this.objectsToSync.push(objectType)
          }
          if (!tmp[objectType]) {
            tmp[objectType] = []
          }
          obj['id'] = i++;
          tmp[objectType].push(obj)
        }
        console.log(tmp)
        this.memberData = tmp;
      },
      (err) => { this.authService.log(err) },
      () => { subM.unsubscribe() });
  }
  async startSync(en: Event) {
    if (!await this.loadingService.show()) { return; }
    let requests = []
    for (let institute of this.objectService.selectedObjects) {
      for (let sel of this.selectedObjects) {
        requests.push(this.cephalixService.putObjectToInstitute(institute.id, sel.objectType, sel.cephalixId))
      }
    }
    forkJoin(requests).subscribe({
      next: async (results) => {
        await this.loadingService.hide();
        for (let val of results) {
          this.objectService.responseMessage(val)
        }
      },
      error: async (err) => {
        await this.loadingService.hide();
        this.objectService.errorMessage(err);
      }
    })
  }
  async stopSync(en: Event) {
    if (!await this.loadingService.show()) { return; }
    let requests = []
    for (let institute of this.objectService.selectedObjects) {
      for (let sel of this.selectedObjects) {
        requests.push(this.cephalixService.deleteObjectFromInstitute(institute.id, sel.objectType, sel.cephalixId))
      }
    }
    forkJoin(requests).subscribe({
      next: async (results) => {
        await this.loadingService.hide();
        for (let val of results) {
          this.objectService.responseMessage(val)
        }
      },
      error: async (err) => {
        await this.loadingService.hide();
        this.objectService.errorMessage(err);
      }
    })
  }
}
