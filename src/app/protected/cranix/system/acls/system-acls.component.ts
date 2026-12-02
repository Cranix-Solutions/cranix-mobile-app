import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { AuthenticationService } from 'src/app/services/auth.service';
import { ModalController } from '@ionic/angular/lazy';
import { TranslateService } from '@ngx-translate/core';
import { SystemService } from 'src/app/services/system.service';
import { Acl } from 'src/app/shared/models/server-models';
import { ManageAclsComponent } from './manage-acls/manage-acls.component';

interface AclAssignment {
  acl: string
  groups: any[]
  users: any[]
}

@Component({
  standalone: false,
  selector: 'cranix-system-acls',
  templateUrl: './system-acls.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./system-acls.component.scss'],
})
export class SystemAclsComponent implements OnInit {
  segment: string = 'groups'
  groupsData = []
  usersData = []
  aclsData: AclAssignment[] = []
  allAclsData: AclAssignment[] = []

  constructor(public authService: AuthenticationService,
    private objectService: GenericObjectService,
    private systemService: SystemService,
    public modalCtrl: ModalController,
    public translateServices: TranslateService)
  {
    this.groupsData = this.objectService.allObjects['group'];
    this.usersData = this.objectService.allObjects['user'];
  }

  ngOnInit() {
    this.readAssignedAcls();
  }

  /**
   * Reads all assigned acls and groups them by the acl name.
   * Only the direct assignments of the groups and users are taken into account.
   */
  readAssignedAcls() {
    this.systemService.getAssignedAcls().subscribe({
      next: (acls: Acl[]) => {
        let groups = this.objectService.allObjects['group'] || [];
        let users = this.objectService.allObjects['user'] || [];
        let overview = new Map<string, AclAssignment>();
        for (let acl of acls) {
          // An explicit deny (allowed = false) is not an assignment.
          if (acl.allowed === false) {
            continue;
          }
          let entry = overview.get(acl.acl);
          if (!entry) {
            entry = { acl: acl.acl, groups: [], users: [] };
            overview.set(acl.acl, entry);
          }
          if (acl.groupId) {
            let group = groups.find(o => o.id == acl.groupId);
            let g = group ? group : { id: acl.groupId, name: '#' + acl.groupId, description: '' };
            if (!entry.groups.some(o => o.id == g.id)) {
              entry.groups.push(g);
            }
          }
          if (acl.userId) {
            let user = users.find(o => o.id == acl.userId);
            let u = user ? user : { id: acl.userId, fullName: '#' + acl.userId };
            if (!entry.users.some(o => o.id == u.id)) {
              entry.users.push(u);
            }
          }
        }
        this.allAclsData = Array.from(overview.values()).sort((a, b) => (a.acl > b.acl) ? 1 : (b.acl > a.acl) ? -1 : 0);
        for (let entry of this.allAclsData) {
          entry.groups.sort((a, b) => (a.name > b.name) ? 1 : (b.name > a.name) ? -1 : 0);
          entry.users.sort((a, b) => (a.fullName > b.fullName) ? 1 : (b.fullName > a.fullName) ? -1 : 0);
        }
        this.aclsData = this.allAclsData;
      },
      error: (err) => { console.log(err); }
    });
  }

  async manageAcls(objectType, object) {
    const modal = await this.modalCtrl.create({
      component: ManageAclsComponent,
      animated: true,
      showBackdrop: true, componentProps: {
        objectType: objectType,
        object: object
      }
    });
    modal.onDidDismiss().then((dataReturned) => {
      if (dataReturned.data) {
        this.authService.log("Object was created or modified", dataReturned.data)
      }
    });
    (await modal).present();
  }

  segmentChanged(event) {
      this.segment = event.detail.value;
  }
  groupFilterChanged() {
    let filter = (<HTMLInputElement>document.getElementById('groupFilter')).value
    this.groupsData = this.objectService.filterObject('group', filter.toLowerCase())
  }
  userFilterChanged() {
    let filter = (<HTMLInputElement>document.getElementById('userFilter')).value
    this.usersData = this.objectService.filterObject('user', filter.toLowerCase())
  }
  aclFilterChanged() {
    let filter = (<HTMLInputElement>document.getElementById('aclsFilter')).value.toLowerCase()
    this.aclsData = this.allAclsData.filter(o => o.acl.toLowerCase().indexOf(filter) != -1)
  }
}
