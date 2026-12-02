import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { AuthenticationService } from 'src/app/services/auth.service';

@Component({
  standalone: false,
    selector: 'cranix-security',
  templateUrl: './security.page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./security.page.scss'],
})
export class SecurityPage {
  constructor(
    public authS: AuthenticationService,
    public translateService: TranslateService
  ) {}
}
