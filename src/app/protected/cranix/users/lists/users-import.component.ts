import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { takeWhile } from 'rxjs/internal/operators/takeWhile';

//own modules
import { UsersService } from 'src/app/services/users.service';
import { LanguageService } from 'src/app/services/language.service';
import { UsersImport } from 'src/app/shared/models/data-model';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { AuthenticationService } from 'src/app/services/auth.service';
import { PlatformService } from 'src/app/ui/platform.service';
import { UserUiService } from 'src/app/ui/users/user-ui.service';

@Component({
  standalone: false,
  selector: 'cranix-users-import',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './users-import.component.html',
})
export class UsersImportComponent implements OnInit {
  alive: boolean = true;
  imports: UsersImport[] = [];
  runningImport: UsersImport = null;

  constructor(
    public authService: AuthenticationService,
    public objectService: GenericObjectService,
    private usersService: UsersService,
    public languageS: LanguageService,
    public route: Router,
    public platform: PlatformService,
    private userUiService: UserUiService,
  ) { }

  get self(): UsersImportComponent {
    return this;
  }

  ngOnInit() {
    this.refreshImports();
  }

  async stopImport() {
    this.objectService.requestSent();
    let subs = this.usersService.stopRunningImport().subscribe(
      (val) => { this.objectService.responseMessage(val) },
      (err) => { this.objectService.errorMessage(err) },
      () => {
        this.refreshImports()
        subs.unsubscribe()
      }
    )
  }

  async startImport() {
    const userImport = new UsersImport();
    userImport.importFile = "";
    delete userImport.result;
    await this.userUiService.openImportStart(userImport);
    this.refreshImports();
  }

  async showImport(userImport: UsersImport) {
    await this.userUiService.openImportResult(userImport);
  }

  onResize(ev: Event) {
  }
  restartImport(startTime: string) {
    this.objectService.requestSent();
    let subs = this.usersService.restartUserImport(startTime).subscribe(
      (val) => { this.objectService.responseMessage(val) },
      (err) => { this.objectService.errorMessage(err) },
      () => {
        this.refreshImports()
        subs.unsubscribe()
      }
    )
  }
  downloadImport(startTime: string, type: string) {
    this.objectService.requestSent();
    this.usersService.getImportAs(startTime, type)
      .pipe(takeWhile(() => this.alive))
      .subscribe({
        next: (x) => {
          this.authService.log('full answer', x);
          this.authService.log('answer is', x.headers.get('content-disposition'));

          var newBlob = new Blob([x.body], { type: x.body.type });

          // For other browsers:
          // Create a link pointing to the ObjectURL containing the blob.
          const data = window.URL.createObjectURL(newBlob);

          var link = document.createElement('a');
          link.href = data;
          link.download = x.headers.get('content-disposition').replace('attachment; filename=', '');
          // this is necessary as link.click() does not work on the latest firefox
          link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

          setTimeout(function () {
            // For Firefox it is necessary to delay revoking the ObjectURL
            window.URL.revokeObjectURL(data);
            link.remove();
          }, 100);
        },
        error: (err) => {
          this.objectService.errorMessage(err);
        }
      })
    //TODO
  }
  deleteImport(startTime: string) {
    this.objectService.requestSent();
    let subs = this.usersService.deleteUserImport(startTime).subscribe(
      (val) => { this.objectService.responseMessage(val) },
      (err) => { this.objectService.errorMessage(err) },
      () => {
        this.refreshImports()
        subs.unsubscribe()
      }
    )
  }

  refreshImports() {
    let subs = this.usersService.getAllImports().subscribe(
      (val) => {
        this.imports = val.sort(function (a, b) {
          if (a.startTime < b.startTime) {
            return 1;
          }
          if (a.startTime > b.startTime) {
            return -1;
          }
          return 0;
        })
      },
      (err) => { console.log(err) },
      () => { subs.unsubscribe() }
    )
    let subs1 = this.usersService.getRunningImport().subscribe(
      (val) => { this.runningImport = val },
      (err) => { console.log(err) },
      () => { subs1.unsubscribe() }
    )
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
