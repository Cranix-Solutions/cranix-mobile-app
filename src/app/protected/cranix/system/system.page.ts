import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { AuthenticationService } from 'src/app/services/auth.service';
import { CrxTab } from 'src/app/ui/tabs/crx-tab.model';

@Component({
  standalone: false,
    selector: 'cranix-system',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './system.page.html'
})
export class SystemPage {
  tabs: CrxTab[] = [
    { label: 'System status', icon: 'stats-chart', route: 'status' },
    { label: 'System services', icon: 'pulse', route: 'services' },
    { label: 'Server configuration', icon: 'cog', route: 'config' },
    { label: 'Acls', icon: 'color-wand', route: 'acls' },
    { label: 'Addon modules', icon: 'hammer', route: 'addons' },
    { label: 'Mailserver', icon: 'mail', route: 'mailserver', enabled: this.authService.isAllowed('system.mailserver') },
    { label: 'Custom translations', icon: 'language', route: 'translations' },
  ];

  constructor(
    public translateService: TranslateService,
    public authService: AuthenticationService
  ) {}
}
