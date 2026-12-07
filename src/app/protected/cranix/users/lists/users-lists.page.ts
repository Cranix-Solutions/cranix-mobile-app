import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { AuthenticationService } from 'src/app/services/auth.service';
import { CrxTab } from 'src/app/ui/tabs/crx-tab.model';

@Component({
  standalone: false,
  selector: 'cranix-users-lists',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './users-lists.page.html'
})
export class UsersListsPage {
  tabs: CrxTab[] = [];

  constructor(
    public authService: AuthenticationService,
    public translateService: TranslateService
  ) {
    this.tabs = [
      { label: 'All users', icon: 'people', route: 'all' },
      { label: 'Import users', icon: 'receipt', route: 'import' },
      {
        label: 'CRX2fa', icon: 'key', route: 'crx2fa',
        enabled: this.authService.isAllowed('2fa.manage'),
      },
      {
        label: 'Parents', icon: 'people-circle', route: 'parents',
        enabled: this.authService.isAllowed('parent.manage'),
      },
      {
        label: 'ID-Cards', icon: 'id-card', route: 'idcards',
        enabled: this.authService.isAllowed('idrequest.manage'),
      },
    ];
  }
}
