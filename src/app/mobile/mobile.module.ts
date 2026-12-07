import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { RouteReuseStrategy } from '@angular/router';
import { RouterModule } from '@angular/router';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular/lazy';
import { TranslateDirective, TranslatePipe } from '@ngx-translate/core';

import { MaterialUiModule } from 'src/app/ui/material-ui.module';
import { PipesModule } from 'src/app/pipes/pipe-modules';
import { CrxIconMobileComponent } from './ui/icon/crx-icon-mobile.component';
import { CrxPageMobileComponent } from './ui/page/crx-page-mobile.component';
import { CrxTabsMobileComponent } from './ui/tabs/crx-tabs-mobile.component';
import { MobileShellComponent } from './shell/mobile-shell.component';
import { CrxToolbarMobileComponent } from './ui/toolbar/crx-toolbar-mobile.component';
import { CrxListToolbarMobileComponent } from './ui/list/crx-list-toolbar-mobile.component';
import { CranixMdListComponent } from './ui/md-list/cranix-md-list.component';
import { UserGroupsPage } from './users/user-groups.page';


/**
 * Boundary for the mobile/Ionic UI.
 *
 * Only files below src/app/mobile may import @ionic/*. Everything that is
 * shared with the desktop UI lives in src/app/ui and uses Angular Material.
 * This module re-exports IonicModule so feature modules can keep using the
 * mobile components without importing Ionic themselves.
 */
@NgModule({
  imports: [
    CommonModule,
    MaterialUiModule,
    IonicModule,
    RouterModule,
    PipesModule,
    TranslatePipe,
    TranslateDirective,
  ],
  exports: [
    IonicModule,
    MaterialUiModule,
    TranslatePipe,
    TranslateDirective,
    CrxIconMobileComponent,
    CrxPageMobileComponent,
    CrxTabsMobileComponent,
    MobileShellComponent,
    CrxToolbarMobileComponent,
    CrxListToolbarMobileComponent,
    CranixMdListComponent,
    UserGroupsPage,
  ],
  declarations: [
    CrxIconMobileComponent,
    CrxPageMobileComponent,
    CrxTabsMobileComponent,
    MobileShellComponent,
    CrxToolbarMobileComponent,
    CrxListToolbarMobileComponent,
    CranixMdListComponent,
    UserGroupsPage,
  ],
})
export class MobileModule {
  static forRoot(): ModuleWithProviders<MobileModule> {
    const ionicRoot = IonicModule.forRoot();
    return {
      ngModule: MobileModule,
      providers: [
        ...(ionicRoot.providers || []),
        { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
      ],
    };
  }
}
