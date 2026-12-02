import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { IonicModule } from '@ionic/angular/lazy';

import { CanActivateViaAcls } from 'src/app/services/auth-guard.service';
import { CranixSharedModule } from 'src/app/shared/cranix-shared.module';
import { PipesModule } from 'src/app/pipes/pipe-modules';

const routes: Routes = [
  {
    path: 'institutes',
    canActivate: [CanActivateViaAcls],
    loadChildren: () => import('./lists/institutes-lists.module').then( m => m.InstitutesListsPageModule)
  },
  {
    path: 'institutes/:id',
    canLoad: [CanActivateViaAcls],
    loadChildren: () => import('./details/institute-details.module').then( m => m.InstituteDetailsPageModule)
  }
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    IonicModule,
    CranixSharedModule
  ],
  declarations: [ ],
  providers: [PipesModule]
})
export class InstitutesPageModule {}
