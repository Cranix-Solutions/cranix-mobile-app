import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AuthenticationService } from 'src/app/services/auth.service';

@Component({
  standalone: false,
    selector: 'cranix-institute-details',
  templateUrl: './institute-details.page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./institute-details.page.scss'],
})
export class InstituteDetailsPage {
  constructor(
    public authService: AuthenticationService
  ) {}
}
