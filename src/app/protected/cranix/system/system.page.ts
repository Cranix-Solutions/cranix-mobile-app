import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { AuthenticationService } from 'src/app/services/auth.service';

@Component({
  standalone: false,
    selector: 'cranix-system',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './system.page.html'
})
export class SystemPage {
  constructor(
    public translateService: TranslateService,
    public authService: AuthenticationService
  ) {}
}
