import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AuthenticationService } from 'src/app/services/auth.service';
import { CrxTab } from 'src/app/ui/tabs/crx-tab.model';

@Component({
  standalone: false,
  selector: 'cranix-webmail',
  templateUrl: './webmail.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./webmail.component.scss'],
})
export class WebmailComponent {
  tabs: CrxTab[] = [
    { label: 'Inbox', icon: 'mail', route: 'inbox' },
    { label: 'Compose', icon: 'create', route: 'compose' },
  ];

  constructor(
    public authService: AuthenticationService
  ) {}
}
