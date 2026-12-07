import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

//own modules
import { CranixSharedModule } from 'src/app/shared/cranix-shared.module';
import { UsersListsPage } from './users-lists.page';
import { UsersComponent } from './users.component';
import { UsersImportComponent } from './users-import.component';
import { Users2faComponent } from './users-2fa';
import { ManageParentsComponent } from './manage-parents/manage-parents.component'
import { IdCardsComponent } from './id-cards/id-cards.component'
import { CanActivateViaAcls } from 'src/app/services/auth-guard.service';
import { UsersImportDesktopComponent } from 'src/app/ui/users/users-import-desktop.component';
import { UsersImportMobileComponent } from 'src/app/mobile/users/users-import-mobile.component';
import { ManageParentsDesktopComponent } from 'src/app/ui/users/manage-parents-desktop.component';
import { ManageParentsMobileComponent } from 'src/app/mobile/users/manage-parents-mobile.component';
import { IdCardsDesktopComponent } from 'src/app/ui/users/id-cards-desktop.component';
import { IdCardsMobileComponent } from 'src/app/mobile/users/id-cards-mobile.component';

const routes: Routes = [
  {
    path: 'users', pathMatch: 'prefix',
    canActivate: [CanActivateViaAcls],
    component: UsersListsPage,
    children: [
      {
        path: 'all',
        component:  UsersComponent
      },
      {
        path: 'import',
        component: UsersImportComponent
      },{
        path: 'crx2fa',
        component: Users2faComponent
      },{
        path: 'parents',
        component: ManageParentsComponent
      },{
        path: 'idcards',
        component: IdCardsComponent
      },
      {
        path: '', pathMatch: 'full',
        redirectTo: 'all'
      }
    ]
  }
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    CranixSharedModule,
    RouterModule.forChild(routes)
  ],
  declarations: [
    UsersListsPage,
    UsersComponent,
    UsersImportComponent,
    Users2faComponent,
    ManageParentsComponent,
    IdCardsComponent,
    UsersImportDesktopComponent,
    UsersImportMobileComponent,
    ManageParentsDesktopComponent,
    ManageParentsMobileComponent,
    IdCardsDesktopComponent,
    IdCardsMobileComponent
  ]
})
export class UsersListsPageModule { }

