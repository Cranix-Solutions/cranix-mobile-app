import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AuthenticationService } from 'src/app/services/auth.service';
import { PlatformService } from 'src/app/ui/platform.service';


@Component({
    standalone: false,
    selector: 'cranix-users-2fa',
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './users-2fa.html'
})
export class Users2faComponent {
    context;
    constructor(
        public authService: AuthenticationService,
        public platform: PlatformService,
    ) {
        this.context = { componentParent: this };
    }
}
