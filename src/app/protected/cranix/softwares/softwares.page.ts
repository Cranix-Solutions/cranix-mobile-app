import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AuthenticationService } from 'src/app/services/auth.service';
import { CrxTab } from 'src/app/ui/tabs/crx-tab.model';

@Component({
  standalone: false,
    selector: 'cranix-softwares',
  templateUrl: './softwares.page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./softwares.page.scss'],
})
export class SoftwaresPage {
  tabs: CrxTab[] = [
    { label: 'Installation sets', icon: 'hammer', route: 'sets' },
    { label: 'Status', icon: 'stats-chart', route: 'status', enabled: !this.authService.isMD() },
    { label: 'Packages', icon: 'create', route: 'packages', enabled: this.authService.isAllowed('software.download') },
  ];

  constructor(
    public authService: AuthenticationService
  ) {}
}
