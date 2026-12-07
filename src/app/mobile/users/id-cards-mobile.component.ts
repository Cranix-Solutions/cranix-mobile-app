import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { IdCardsComponent } from 'src/app/protected/cranix/users/lists/id-cards/id-cards.component';

/** Mobile (Ionic) ID-card requests tab. */
@Component({
  standalone: false,
  selector: 'crx-id-cards-mobile',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './id-cards-mobile.component.html',
  styleUrls: ['./id-cards-mobile.component.scss'],
})
export class IdCardsMobileComponent {
  @Input({ required: true }) host: IdCardsComponent;
}
