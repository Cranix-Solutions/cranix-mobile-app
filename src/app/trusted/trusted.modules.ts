import { NgModule } from '@angular/core';
import { RouterModule,Routes } from '@angular/router';
import { FullCalendarModule } from '@fullcalendar/angular';

import { CranixSharedModule } from 'src/app/shared/cranix-shared.module';
import { RegisterCourseComponent } from './register-course/register-course.component';
import { RegisterPTMComponent } from './register-ptm/register-ptm.component';
import { ExternalDocumentAccessComponent } from './external-document-access/external-document-access.component';
const routes: Routes = [
  {
    path: '',
    children: [
        { 
          path: 'registerPTM/:id',
          component: RegisterPTMComponent
        },
        { 
          path: 'registerCourse/:id',
          component: RegisterCourseComponent
        },
        {
          path: 'externalDocumentAccess/:id',
          component: ExternalDocumentAccessComponent
        }
    ]
  }
];

@NgModule({
  imports: [
    CranixSharedModule,
    FullCalendarModule,
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule,RegisterPTMComponent, RegisterCourseComponent, ExternalDocumentAccessComponent],
  declarations: [RegisterPTMComponent, RegisterCourseComponent, ExternalDocumentAccessComponent]
})
export class TrustedModule {}
