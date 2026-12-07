import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { AuthenticationService } from 'src/app/services/auth.service';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { LanguageService } from 'src/app/services/language.service';
import { ParentsService } from 'src/app/services/parents.service';
import { CrxCalendarService } from 'src/app/services/crx-calendar.service';
import { Group, PTMTeacherInRoom, ParentTeacherMeeting, User } from 'src/app/shared/models/data-model';
import { PlatformService } from 'src/app/ui/platform.service';
import { UiService } from 'src/app/ui/ui.service';
import { ParentEditDialogComponent } from 'src/app/ui/users/parent-edit-dialog.component';
import { PtmSelectDialogComponent } from 'src/app/ui/users/ptm-select-dialog.component';
import { PtmSettingsDialogComponent } from 'src/app/ui/users/ptm-settings-dialog.component';

@Component({
  standalone: false,
  selector: 'app-manage-parents',
  templateUrl: './manage-parents.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './manage-parents.component.css'
})
export class ManageParentsComponent {

  classes: Group[] = []
  rowData: any[] = []
  nextPtms: ParentTeacherMeeting[] = []
  formerPtms: ParentTeacherMeeting[] = []
  selectedPTM: ParentTeacherMeeting
  isAddEditParentOpen: boolean = false
  isPtmSettingsOpen: boolean = false
  isRegisterEventOpen: boolean = false
  isRegisterRoomOpen: boolean = false
  isSelectPtmOpen: boolean = false
  isUpcomming: boolean = false;
  selectedParent: User
  selectedChildren: User[]
  children: User[] = []
  parents: User[] = []
  ptmSettings = {
	  "ALLOW_MULTI_USE_OF_ROOMS":"",
	  'SEND_NOTIFICATION_TO_STUDENTS':"",
	  "DELAY_BETWEEN_EMAILS":"",
	  "SENDER_ADDRESS":"",
	  "LetterSubjectTemplate":"",
	  "LetterStudentTemplate":"",
	  "LetterParentTemplate":""
  };
  loadingData: boolean = true
  objectKeys = []
  parentKeys = ['givenName', 'surName', 'emailAddress', 'telefonNummer']
  requestKeys = ['parentId', 'givenName', 'surName', 'birthDay', 'className']
  segment: string = "parents"
  context
  ptmTeacherInRoom: PTMTeacherInRoom
  constructor(
    public authService: AuthenticationService,
    public objectService: GenericObjectService,
    private languageS: LanguageService,
    private calendarService: CrxCalendarService,
    private parentsService: ParentsService,
    public platform: PlatformService,
    private uiService: UiService,
    private dialog: MatDialog,
  ) {
    this.context = { componentParent: this };
    this.loadData()
    for (let o of this.objectService.allObjects['user']) {
      if (o.role == 'students') {
        this.children.push(o)
      }
    }
    for (let g of this.objectService.allObjects['group']) {
      if (g.groupType == 'class') {
        this.classes.push(g)
      }
    }
  }

  get self(): ManageParentsComponent {
    return this;
  }

  segmentChanged(event) {
    console.log(event)
    this.setSegment(event.detail.value)
  }

  setSegment(value: string) {
    this.segment = value
    this.loadData()
  }

  loadData() {
    switch (this.segment) {
      case 'parents': {
        this.objectKeys = this.parentKeys
        this.parentsService.getParents().subscribe((val) => { this.rowData = val })
        break;
      }
      case 'requests': {
        this.objectKeys = this.requestKeys
        this.parentsService.getParentRequests().subscribe((val) => { this.rowData = val })
        break;
      }
      case 'ptm': {
        this.loadingData = true
        this.parentsService.get().subscribe(
          (val) => {
            this.nextPtms = [];
            if (val) {
              for (let o of val) {
                this.nextPtms.push(o)
              }
            }
            this.parentsService.getFormer().subscribe(
              (val2) => {
                this.formerPtms = val2
                this.loadingData = false
              }
            )
          }
        )
      }
    }
  }
  startTimeSet() {
    let start = new Date(this.selectedPTM.start)
    console.log(this.selectedPTM)
    if (!this.selectedPTM.end) {
      this.selectedPTM.end = new Date(start.getTime() + 3600000 * 6)
    }
    if (!this.selectedPTM.startRegistration) {
      this.selectedPTM.startRegistration = new Date(start.getTime() - (3600000 * 24 * 7))
    }
    if (!this.selectedPTM.endRegistration) {
      this.selectedPTM.endRegistration = new Date(start.getTime() - (3600000 * 24 * 2))
    }
    this.selectedPTM = this.calendarService.adaptPtmTimes(this.selectedPTM)
    console.log(this.selectedPTM)
  }

  selectPtm(ptm: ParentTeacherMeeting) {
    if (ptm) {
      this.selectedPTM = this.calendarService.adaptPtmTimes(ptm)
      let now = new Date().valueOf();
      let start = new Date(this.selectedPTM.start).valueOf()
      this.isUpcomming = (now < start)
    } else {
      this.selectedPTM = new ParentTeacherMeeting()
      for (let cl of this.classes) {
        this.selectedPTM.classes.push(cl)
      }
      this.isUpcomming = true
    }
    this.isSelectPtmOpen = false
  }
  checkPtmTimes(ptm: ParentTeacherMeeting) {
    let now = new Date().getTime();
    let start = new Date(ptm.start).getTime();
    let end = new Date(ptm.end).getTime();
    let startReg = new Date(ptm.startRegistration).getTime();
    let endReg = new Date(ptm.endRegistration).getTime();
    let messages = []
    if (start < now) {
      messages.push(this.languageS.trans('The PTM must be in the future.'))
    }
    if (end < start) {
      messages.push(this.languageS.trans('The PTM must ends later then start.'))
    }
    if (endReg > start) {
      messages.push(this.languageS.trans('The registration must ends befor the PTM starts.'))
    }
    if (endReg < startReg) {
      messages.push(this.languageS.trans('The registration must ends then starts.'))
    }
    if (messages.length > 0) {
      this.objectService.errorMessage(messages.join(" "))
      return false
    }
    return true
  }
  addEditPTM() {
    if (!this.checkPtmTimes(this.selectedPTM)) {
      return
    }
    this.calendarService.convertPtmTimes(this.selectedPTM)
    console.log(this.selectedPTM)
    this.objectService.requestSent();
    if (this.selectedPTM.id > 0) {
      this.parentsService.modifyPtm(this.selectedPTM).subscribe((val) => {
        this.objectService.responseMessage(val)
        this.parentsService.getPTMById(this.selectedPTM.id).subscribe((val2) => {
          this.selectPtm(val2)
        })
      })
    } else {
      console.log(this.selectedPTM)
      this.parentsService.addPtm(this.selectedPTM).subscribe((val) => {
        this.objectService.responseMessage(val)
        if (val.code == "OK") {
          console.log(val)
          this.parentsService.getPTMById(val.objectId).subscribe((val2) => {
            this.nextPtms.push(val2)
            this.selectPtm(val2)
          })
        }
      })
    }
  }

  async presentDeleteAlert() {
    const confirmed = await this.uiService.confirm(
      this.languageS.trans('Confirm!'),
      this.languageS.trans('Do you realy want to delete?') + '\n' + this.selectedPTM.title
    );
    if (confirmed) {
      this.deletePtm(this.selectedPTM.id)
    }
  }
  deletePtm(ptmId: number) {
    this.objectService.requestSent();
    this.parentsService.deletePtm(ptmId).subscribe((val) => {
      this.objectService.responseMessage(val)
      this.selectedPTM = null
      this.loadData()
    })
  }

  doRegisterRoom() {
    this.parentsService.registerRoom(this.selectedPTM.id, this.ptmTeacherInRoom).subscribe(
      (val) => {
        this.objectService.responseMessage(val);
        this.isRegisterRoomOpen = false
      }
    )
  }
  sendMails() {
    this.objectService.requestSent();
    this.parentsService.sendMails(this.selectedPTM.id).subscribe(
      (val) => {
        this.objectService.responseMessage(val);
        this.isRegisterRoomOpen = false
      }
    )
  }

  async redirectToEdit(parent: User) {
    if (parent) {
      this.selectedParent = parent
      this.selectedChildren = []
      for (let childId of parent.childIds) {
        this.selectedChildren.push(
          this.objectService.getObjectById("user", childId)
        )
      }
    } else {
      this.selectedParent = new User()
    }
    if (this.platform.isMobile()) {
      this.isAddEditParentOpen = true;
      return;
    }
    const ref = this.dialog.open(ParentEditDialogComponent, {
      data: {
        parent: this.selectedParent,
        children: this.children,
        selectedChildren: this.selectedChildren || [],
      },
      autoFocus: false,
      maxWidth: '95vw',
    });
    const result = await firstValueFrom(ref.afterClosed());
    if (result) {
      this.selectedParent = result.parent;
      this.selectedChildren = result.children;
      this.addEditParent();
    }
  }

  addEditParent() {
    this.selectedParent.role = 'parents'
    if (this.selectedParent.id) {
      this.parentsService.modifyParent(this.selectedParent).subscribe((val) => {
        this.objectService.responseMessage(val)
        if (val.code == "OK") {
          this.parentsService.setChildren(this.selectedParent.id, this.selectedChildren).subscribe((val2) => {
            this.objectService.responseMessage(val2)
            this.isAddEditParentOpen = false
            this.parentsService.getParents().subscribe((val3) => { this.rowData = val3 })
            this.selectedChildren = []
          })
        }
      })
    } else {
      this.selectedParent.birthDay = this.calendarService.toIonDate(new Date())
      this.parentsService.addParent(this.selectedParent).subscribe((val) => {
        this.objectService.responseMessage(val)
        if (val.code == "OK") {
          this.parentsService.setChildren(val.objectId, this.selectedChildren).subscribe((val2) => {
            this.objectService.responseMessage(val2)
            this.isAddEditParentOpen = false
            this.parentsService.getParents().subscribe((val3) => { this.rowData = val3 })
            this.selectedChildren = []
          })
        }
      })
    }
  }

  getPTMSettings() {
    this.openPtmSettings();
  }

  async openPtmSettings() {
    this.parentsService.getPTMSettings().subscribe(async (val) => {
      this.ptmSettings = val
      if (this.platform.isMobile()) {
        this.isPtmSettingsOpen = true;
        return;
      }
      const ref = this.dialog.open(PtmSettingsDialogComponent, {
        data: { settings: val },
        autoFocus: false,
        maxWidth: '95vw',
      });
      const settings = await firstValueFrom(ref.afterClosed());
      if (settings) {
        this.ptmSettings = settings;
        this.applyPtmSettings(true);
      }
    });
  }

  async openSelectPtm() {
    if (this.platform.isMobile()) {
      this.isSelectPtmOpen = true;
      return;
    }
    const ref = this.dialog.open(PtmSelectDialogComponent, {
      data: { nextPtms: this.nextPtms, formerPtms: this.formerPtms },
      autoFocus: false,
      maxWidth: '95vw',
    });
    const ptm = await firstValueFrom(ref.afterClosed());
    if (ptm) {
      this.selectPtm(ptm);
    }
  }

  applyPtmSettings(save: boolean) {
    if (save) {
      console.log(this.ptmSettings)
      this.parentsService.setPTMSettings(this.ptmSettings).subscribe(
        (val) => {
          this.objectService.responseMessage(val)
          this.isPtmSettingsOpen = false;
        }
      )
    } else {
      this.isPtmSettingsOpen = false;
    }
  }

  setPTMSettings(save, modal) {
    modal.dismiss();
    this.applyPtmSettings(save);
  }
}
