import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Location } from '@angular/common';

import { AuthenticationService } from 'src/app/services/auth.service';

/** Mobile application shell: the existing Ionic menu and router outlet. */
@Component({
  standalone: false,
  selector: 'crx-mobile-shell',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './mobile-shell.component.html',
})
export class MobileShellComponent {
  disabled = false;

  constructor(
    public authService: AuthenticationService,
    public location: Location,
  ) {}
}
