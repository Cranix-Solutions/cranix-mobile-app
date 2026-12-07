import { Component, AfterViewInit, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { AuthenticationService } from 'src/app/services/auth.service';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { UsersService } from 'src/app/services/users.service';
import { LanguageService } from 'src/app/services/language.service';
import { IdRequest } from 'src/app/shared/models/data-model';
import { PlatformService } from 'src/app/ui/platform.service';
import { UiService } from 'src/app/ui/ui.service';
import { IdRequestDialogComponent } from 'src/app/ui/users/id-request-dialog.component';

@Component({
  standalone: false,
  selector: 'app-id-cards',
  templateUrl: './id-cards.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './id-cards.component.css'
})
export class IdCardsComponent implements AfterViewInit {

  allRequests: IdRequest[] = []
  isEditIdModalOpen: boolean = false
  openedOnly: boolean = true
  workMode: string = "all"
  workModes: string[] = ['all', 'opened', 'expired', 'valid', 'release']
  releasing: boolean = false
  requests: IdRequest[] = []
  selectedRequest: IdRequest = new IdRequest()
  start: number = -1
  nextValidity: string;
  now: number = new Date().getTime()
  picturesProSite: number = 30
  pictures: number[] = [8, 15, 30, 40, 50, 60, 70]

  constructor(
    public authService: AuthenticationService,
    private objectService: GenericObjectService,
    public userService: UsersService,
    private languageService: LanguageService,
    public platform: PlatformService,
    private uiService: UiService,
    private dialog: MatDialog,
  ) { }

  get self(): IdCardsComponent {
    return this;
  }

  ngAfterViewInit() {
    this.readData()
  }
  readData() {
    this.userService.getIdRequests().subscribe(
      (val) => {
        this.allRequests = val
        this.searchRequests()
      }
    )
  }
  searchRequests() {
    this.requests = []
    let search = (<HTMLInputElement>document.getElementById('search-requests'))
    let filter = ""
    if (search) {
      filter = search.value.toLowerCase()
    }
    let tmp = []
    for (let o of this.allRequests) {
      switch (this.workMode) {
        case 'opened': {
          if (o.allowed) continue;
          break;
        }
        case 'expired': {
          if (!o.allowed || !this.isDateWithinNext30Days(o.validUntil)) continue;
          break;
        }
        case 'valid': {
          if (!o.allowed || this.isDateWithinNext30Days(o.validUntil)) continue;
          break;
        }
      }
      if (
        (o.creator.fullName.toLowerCase().indexOf(filter) > -1) ||
        (o.comment.toLowerCase().indexOf(filter) > -1)
      ) {
        tmp.push(o)
      }
    }
    this.requests = tmp;
  }
  changeAllowed() {
    if (this.nextValidity && this.selectedRequest.allowed) {
      this.selectedRequest.validUntil = this.nextValidity;
    }
  }

  setIdRequest(popOver?: any) {
    this.userService.setIdRequest(this.selectedRequest).subscribe(
      (val) => {
        this.objectService.responseMessage(val)
        this.readData()
        this.closePopOver(popOver)
      }
    )
  }

  deleteIdRequest(request: IdRequest) {
    this.selectedRequest = request;
    this.confirmDelete('Do you realy want to delete?', request.creator.fullName, () => {
      this.userService.deleteIdRequest(request.id).subscribe(
        (val) => {
          this.selectedRequest = new IdRequest()
          this.objectService.responseMessage(val)
          this.readData()
        });
    });
  }

  deleteAllShown() {
    this.confirmDelete('Do you realy want to delete all shown IDs?', '', async () => {
      for (let request of this.requests) {
        let val = await firstValueFrom(this.userService.deleteIdRequest(request.id))
        this.objectService.responseMessage(val)
      }
      this.readData()
    });
  }

  private async confirmDelete(messageKey: string, detail: string, onConfirm: () => void) {
    const confirmed = await this.uiService.confirm(
      '',
      this.languageService.trans(messageKey) + (detail ? '\n' + detail : '')
    );
    if (confirmed) {
      onConfirm();
    }
  }

  async getIdRequest(id: number) {
    this.userService.getIdRequest(id).subscribe(
      async (val) => {
        this.selectedRequest = val
        this.selectedRequest.picture = "data:image/jpg;base64," + val.picture
        if (this.platform.isMobile()) {
          this.isEditIdModalOpen = true
          return
        }
        const ref = this.dialog.open(IdRequestDialogComponent, {
          data: { request: this.selectedRequest },
          autoFocus: false,
          width: '520px',
          maxWidth: '95vw',
        });
        const action = await firstValueFrom(ref.afterClosed());
        if (action === 'save') {
          this.setIdRequest();
        } else if (action === 'delete') {
          this.deleteIdRequest(this.selectedRequest);
        }
      }
    )
  }
  closePopOver(popOver?: any) {
    if (popOver) {
      popOver.dismiss();
    }
    this.isEditIdModalOpen = false;
  }

  changeMode(event) {
    this.workMode = event.detail.value;
    if (this.workMode == 'release') {
      this.doRelease(true);
    } else {
      this.searchRequests();
    }
  }

  setWorkMode(value: string) {
    this.workMode = value;
    if (this.workMode == 'release') {
      this.doRelease(true);
    } else {
      this.searchRequests();
    }
  }

  doRelease(reset: boolean) {
    if (reset) {
      this.start = -1
    }
    this.requests = []
    while (true) {
      this.start++
      if (this.allRequests.length == this.start || this.requests.length == this.picturesProSite) {
        break;
      }
      let request = this.allRequests[this.start]
      //todo list expiered IDs also
      if (request && request.allowed && !this.isDateWithinNext30Days(request.validUntil)) {
        continue
      }
      this.getPictureOfRequest(request)
      this.requests.push(request)
    }
  }
  doNotRelease(indx: number) {
    this.requests.splice(indx, 1)
  }

  async release() {
    this.releasing = true
    let tmp = this.authService.settings.okMessageDuration;
    this.authService.settings.okMessageDuration = 1;
    for (let request of this.requests) {
      request.allowed = true
      request.validUntil = this.nextValidity
      let resp = await firstValueFrom(this.userService.setIdRequest(request))
      this.objectService.responseMessage(resp);
    }
    if (this.start < this.allRequests.length) {
      this.doRelease(false)
    } else {
      this.readData()
    }
    this.releasing = false
    this.authService.settings.okMessageDuration = tmp;
  }

  getPictureOfRequest(request) {
    this.userService.getIdRequest(request.id).subscribe(
      (val) => {
        request.picture = "data:image/jpg;base64," + val.picture
      }
    )
  }

  isDateWithinNext30Days(dateStr: string): boolean {
    if (!dateStr) return true;
    // Erwartetes Format: YYYY-MM-DD
    const parts = dateStr.split('-');
    if (parts.length !== 3) return true;

    const year = Number(parts[0]);
    const month = Number(parts[1]); // 1-12
    const day = Number(parts[2]);   // 1-31

    // Grundvalidierung
    if (
      Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day) ||
      month < 1 || month > 12 || day < 1 || day > 31
    ) {
      return true;
    }

    // Konstruktion des Datums (Monatsangabe in JS Date ist 0-basiert)
    const inputDate = new Date(year, month - 1, day);

    // Datum heute (mit Uhrzeit 00:00:00)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Datum 30 Tage in der Zukunft (mit Uhrzeit 00:00:00)
    const maxDate = new Date(today);
    maxDate.setDate(today.getDate() + 30);

    // Vergleiche: inputDate muss <= maxDate sein, UND >= heute (je nach Anforderung)
    // Falls nur Zukunftszustände relevant sind, benutze inputDate >= today.
    return inputDate <= maxDate;
  }
}
