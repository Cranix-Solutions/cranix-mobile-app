import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CrxTab } from 'src/app/ui/tabs/crx-tab.model';

@Component({
  standalone: false,
    selector: 'cranix-hwconf-details',
  templateUrl: './hwconf-details.page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./hwconf-details.page.scss'],
})
export class HwconfDetailsPage {
  tabs: CrxTab[] = [
    { label: 'All hwconfs', icon: 'caret-back', route: 'all' },
    { label: 'edit', icon: 'create', route: 'edit' },
    { label: 'Mulitcast Cloning', icon: 'logo-buffer', route: 'members' },
  ];

  constructor(
    public translateService: TranslateService
  ) {}
}
