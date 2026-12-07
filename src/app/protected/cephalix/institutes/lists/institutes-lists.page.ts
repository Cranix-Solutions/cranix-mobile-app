import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { AuthenticationService } from 'src/app/services/auth.service';
import { CrxTab } from 'src/app/ui/tabs/crx-tab.model';

@Component({
  standalone: false,
    selector: 'cranix-institutes-lists',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './institutes-lists.page.html'
})
export class InstitutesListsPage {
  tabs: CrxTab[] = [
    { label: 'All institutes', icon: 'caret-back', route: 'all' },
    { label: 'Status', icon: 'stats-chart', route: 'status' },
    { label: 'Sync objects', icon: 'code-working', route: 'sync' },
    { label: 'Manage institutes', icon: 'people-outline', route: 'manage', enabled: this.authService.session?.name === 'Administrator' },
  ];

  constructor(
    public translateService: TranslateService,
    public authService: AuthenticationService
  ) {
  }
}
