import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { SelfManagementService } from 'src/app/services/selfmanagement.service';
import { takeWhile } from 'rxjs/operators';
import { AuthenticationService } from 'src/app/services/auth.service';
import { CrxTab } from 'src/app/ui/tabs/crx-tab.model';

@Component({
  standalone: false,
    selector: 'cranix-profile',
  templateUrl: './profile.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit, OnDestroy {

  alive: boolean = true;
  vpn: boolean;
  tabs: CrxTab[] = this.buildTabs();

  constructor(
    private selfS: SelfManagementService,
    public authService: AuthenticationService
  ) {
    if (this.authService.isAllowed('permitall')) {
      this.selfS.getVPNhave()
        .pipe(takeWhile(() => this.alive))
        .subscribe((res) => {
          this.vpn = res;
          this.tabs = this.buildTabs();
        })
    }

  }

  ngOnInit() { }

  ngOnDestroy() {
    this.alive = false;
  }

  private buildTabs(): CrxTab[] {
    if (!this.authService.isAllowed('permitall')) {
      return [];
    }
    const tabs: CrxTab[] = [
      { label: 'mySelf', icon: 'person', route: 'myself' },
      { label: 'myFiles', icon: 'folder', route: 'myFiles' },
      { label: 'myDevice', icon: 'desktop', route: 'mydevice' },
    ];
    if (this.vpn) {
      tabs.push({ label: 'VPN', icon: 'security', route: 'myVPN' });
    }
    if (this.authService.isAllowed('2fa.use')) {
      tabs.push({ label: 'CRX2fa', icon: 'key', route: 'crx2fa' });
    }
    return tabs;
  }
}
