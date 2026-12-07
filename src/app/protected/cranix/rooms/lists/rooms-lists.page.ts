import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AuthenticationService } from 'src/app/services/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { CrxTab } from 'src/app/ui/tabs/crx-tab.model';

@Component({
  standalone: false,
    selector: 'cranix-rooms-lists',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './rooms-lists.page.html'
})      
export class RoomsListsPage {
  tabs: CrxTab[] = [
    { label: 'All rooms', icon: 'caret-back', route: 'all' },
    { label: 'AdHoc rooms', icon: 'wifi', route: 'adhoc' },
  ];

  constructor(
    public authService: AuthenticationService,
    public translateService: TranslateService
  ) {}  
}
