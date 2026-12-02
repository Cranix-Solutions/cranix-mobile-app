import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AuthenticationService } from 'src/app/services/auth.service';

@Component({
  standalone: false,
    selector: 'cranix-softwares',
  templateUrl: './softwares.page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./softwares.page.scss'],
})
export class SoftwaresPage {
  constructor(
    public authService: AuthenticationService
  ) {}
}
