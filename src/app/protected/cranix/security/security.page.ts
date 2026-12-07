import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { AuthenticationService } from 'src/app/services/auth.service';
import { CrxTab } from 'src/app/ui/tabs/crx-tab.model';

@Component({
  standalone: false,
    selector: 'cranix-security',
  templateUrl: './security.page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./security.page.scss'],
})
export class SecurityPage {
  tabs: CrxTab[] = [
    { label: 'Room access', icon: 'key', route: 'access' },
    { label: 'Firewall', icon: 'firewall', route: 'firewall' },
    { label: 'Proxy', icon: 'proxy', route: 'proxy', enabled: this.authS.isAllowed('system.proxy') },
    { label: 'DNS-Filter', icon: 'globe-outline', route: 'unbound', enabled: this.authS.isAllowed('system.unbound') },
    { label: 'Access log', icon: 'receipt-outline', route: 'access-log', enabled: this.authS.isAllowed('system.superuser') },
  ];

  constructor(
    public authS: AuthenticationService,
    public translateService: TranslateService
  ) {}
}
