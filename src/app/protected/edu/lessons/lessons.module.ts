import { NgModule } from '@angular/core';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { IonicModule } from '@ionic/angular/lazy';
import { FullCalendarModule } from '@fullcalendar/angular';

import { CanActivateViaAcls } from 'src/app/services/auth-guard.service';
import { ChallengeCanDeactivate } from 'src/app/services/challenges.service';
import { CranixSharedModule } from 'src/app/shared/cranix-shared.module';
import { LessonsPage } from './lessons.page';
import { CoursesComponent } from './courses/courses.component';
import { RoomControlComponent } from './room-control/room-control.component';
import { RoomDevComponent } from './room-control/device/roomdev.component';
import { MypositiveComponent } from './mypositive/mypositive.component';
import { ChallengesComponent } from './challenges/challenges.component'
import { TestsComponent } from './tests/tests.component'
import { PtmsComponent } from './ptms/ptms.component';
import { TeachingSubjectsComponent } from './teaching-subjects/teaching-subjects.component'
import { QuillModule } from 'ngx-quill'

const routes: Routes = [
  {
    path: 'lessons',
    canActivate: [CanActivateViaAcls],
    component: LessonsPage,
    children: [
      {
        path: 'ptms',
        component: PtmsComponent
      },{
        path: 'subjects',
        component: TeachingSubjectsComponent
      },{
        path: 'tests',
        canDeactivate: [ChallengeCanDeactivate],
        component: TestsComponent
      },
      {
        path: 'challenges',
        canDeactivate: [ChallengeCanDeactivate],
        component: ChallengesComponent
      },
      {
        path: 'roomcontrol',
        component: RoomControlComponent
      },
      {
        path: 'courses',
        component: CoursesComponent
      },
      {
        path: 'mypositive',
        component: MypositiveComponent
      },
      {
        path: '',
        redirectTo: 'tests', pathMatch: 'full'
      }
    ]
  }
];

@NgModule({
  imports: [
    CranixSharedModule,
    CommonModule,
    DragDropModule,
    FormsModule,
    FullCalendarModule,
    IonicModule,
    QuillModule.forRoot(),
    RouterModule.forChild(routes),
  ],
  declarations: [
    LessonsPage,
    CoursesComponent,
    ChallengesComponent,
    RoomControlComponent,
    RoomDevComponent,
    MypositiveComponent,
    PtmsComponent,
    TestsComponent,
    TeachingSubjectsComponent
  ],
  providers:
    [ChallengeCanDeactivate]
})
export class LessonsModule { }
