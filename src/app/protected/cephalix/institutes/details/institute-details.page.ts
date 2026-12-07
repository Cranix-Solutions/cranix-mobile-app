import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AuthenticationService } from 'src/app/services/auth.service';
import { CrxTab } from 'src/app/ui/tabs/crx-tab.model';

@Component({
  standalone: false,
    selector: 'cranix-institute-details',
  templateUrl: './institute-details.page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./institute-details.page.scss'],
})
export class InstituteDetailsPage {
  tabs: CrxTab[] = [
    { label: 'All institutes', icon: 'caret-back', route: 'all' },
    { label: 'edit', icon: 'build-sharp', route: 'edit' },
    { label: 'Status', icon: 'stats-chart', route: 'status' },
    { label: 'synced objects', icon: 'code-working', route: 'synced-objects' },
  ];

  constructor(
    public authService: AuthenticationService
  ) {}
}
