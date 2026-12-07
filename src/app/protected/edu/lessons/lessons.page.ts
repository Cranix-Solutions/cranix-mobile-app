import { Component, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, Subscription } from 'rxjs';
//own modules
import { ChallengesService } from 'src/app/services/challenges.service';
import { AuthenticationService } from 'src/app/services/auth.service';
import { CrxTab } from 'src/app/ui/tabs/crx-tab.model';

@Component({
  standalone: false,
    selector: 'cranix-lessons',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './lessons.page.html',
})
export class LessonsPage implements OnDestroy {

    private routerSub: Subscription;
    tabs: CrxTab[] = [
      { label: 'Teaching Subjects', icon: 'book', route: 'subjects', enabled: this.authService.isAllowed('subject.manage') },
      { label: 'Create Tests', icon: 'list', route: 'challenges', enabled: this.authService.isAllowed('challenge.manage') },
      { label: 'Tests', icon: 'list', route: 'tests' },
      { label: 'Room', icon: 'grid', route: 'roomcontrol', enabled: this.authService.isAllowed('education.room') },
      { label: 'Proxy', icon: 'globe', route: 'mypositive', enabled: this.authService.isAllowed('education.proxy') },
      { label: 'PTM', icon: 'calendar', route: 'ptms', enabled: this.authService.isOneOfAllowed(['ptm.manage', 'ptm.use']) },
      { label: 'Courses', icon: 'calendar-clear', route: 'courses', enabled: this.authService.isOneOfAllowed(['course.manage', 'course.use']) },
    ];

    constructor(
      public challengesService: ChallengesService,
      public authService: AuthenticationService,
      private router: Router
    ){
      this.routerSub = this.router.events
        .pipe(filter(event => event instanceof NavigationEnd))
        .subscribe((event: NavigationEnd) => {
          if (event.urlAfterRedirects.startsWith('/pages/edu/lessons')) {
            this.cleanUp();
          }
        });
    }

    ngOnDestroy() {
      this.routerSub?.unsubscribe();
    }

    cleanUp(){
      console.log("cleanUp called")
      this.challengesService.modified = false;
    }
}
