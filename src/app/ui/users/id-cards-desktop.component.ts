import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { IdCardsComponent } from 'src/app/protected/cranix/users/lists/id-cards/id-cards.component';

/** Desktop (Angular Material) ID-card requests tab. */
@Component({
  standalone: false,
  selector: 'crx-id-cards-desktop',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './id-cards-desktop.component.html',
  styleUrls: ['./id-cards-desktop.component.scss'],
})
export class IdCardsDesktopComponent {
  @Input({ required: true }) host: IdCardsComponent;
}
