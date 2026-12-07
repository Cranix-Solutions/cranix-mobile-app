import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AuthenticationService } from 'src/app/services/auth.service';
import { CrxTab } from 'src/app/ui/tabs/crx-tab.model';

@Component({
  standalone: false,
    selector: 'cranix-devices-lists',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './devices-lists.page.html'
})      
export class DevicesListsPage {
  tabs: CrxTab[] = [
    { label: 'All devices', icon: 'caret-back', route: 'all' },
    { label: 'Printers', icon: 'print', route: 'printers' },
  ];

  constructor(
    public authService: AuthenticationService
  ) {}  
}
