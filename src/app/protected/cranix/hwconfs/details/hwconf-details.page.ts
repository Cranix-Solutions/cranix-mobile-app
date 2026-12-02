import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  standalone: false,
    selector: 'cranix-hwconf-details',
  templateUrl: './hwconf-details.page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./hwconf-details.page.scss'],
})
export class HwconfDetailsPage {
  constructor(
    public translateService: TranslateService
  ) {}
}
