import { NgModule,CUSTOM_ELEMENTS_SCHEMA, isDevMode, provideZoneChangeDetection } from '@angular/core';
import { RouteReuseStrategy } from '@angular/router';
import { ServiceWorkerModule } from '@angular/service-worker';

import { IonicModule, IonicRouteStrategy } from '@ionic/angular/lazy';
import { IonicStorageModule } from '@ionic/storage-angular';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { HttpClientModule, HttpClient } from '@angular/common/http';
import { provideTranslateService, TranslateLoader } from '@ngx-translate/core';
import { CrxTranslateLoader } from './services/custom-translate-loader';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { QuillConfigModule } from 'ngx-quill/config';

//own modules
import { CranixSharedModule } from './shared/cranix-shared.module';

//own pages
import { LoginPage } from './public/login/login.page';
import { MobileLoginPage } from './public/login/mobile-login.page';
//own services
import { CrxCalendarService } from './services/crx-calendar.service';
import { CephalixService } from './services/cephalix.service';
import { CourseService } from './services/course.service';
import { DevicesService } from './services/devices.service';
import { EductaionService } from './services/education.service';
import { GenericObjectService } from './services/generic-object.service';
import { CrxObjectService } from './services/crx-object-service';
import { GroupsService } from './services/groups.service';
import { HwconfsService } from './services/hwconfs.service';
import { ImportService } from './services/import.service';
import { InformationsService } from './services/informations.services';
import { LanguageService } from './services/language.service';
import { MailService } from './services/mail.service';
import { PrintersService } from './services/printers.service';
import { ParentsService } from './services/parents.service';
import { RoomsService } from './services/rooms.service';
import { SecurityService } from './services/security-service';
import { SoftwareService } from './services/softwares.service';
import { SystemService } from './services/system.service';
import { UsersService } from './services/users.service';
import { UtilsService } from './services/utils.service';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { quillTextToolbar } from './shared/models/constants';

export function createTranslateLoader(http: HttpClient) {
  return new CrxTranslateLoader(http);
}

@NgModule({
  declarations: [
    AppComponent,
    LoginPage,
    MobileLoginPage
  ],
  imports: [
    BrowserAnimationsModule,
    CranixSharedModule,
    DragDropModule,
    HttpClientModule,
    IonicModule.forRoot(),
    IonicStorageModule.forRoot(),
    QuillConfigModule.forRoot({
      modules: {
        syntax: false,
        formula: false,
        toolbar: quillTextToolbar
      }
    }),
    AppRoutingModule,
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: !isDevMode(),
      // Register the ServiceWorker as soon as the application is stable
      // or after 30 seconds (whichever comes first).
      registrationStrategy: 'registerWhenStable:30000'
    })
  ],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideZoneChangeDetection(),
    CephalixService,
    CourseService,
    CrxObjectService,
    CrxCalendarService,
    DevicesService,
    EductaionService,
    GenericObjectService,
    GroupsService,
    HwconfsService,
    ImportService,
    InformationsService,
    LanguageService,
    MailService,
    PrintersService,
    ParentsService,
    RoomsService,
    SecurityService,
    SoftwareService,
    SystemService,
    provideTranslateService({
      loader: {
        provide: TranslateLoader,
        useFactory: createTranslateLoader,
        deps: [HttpClient]
      }
    }),
    UsersService,
    UtilsService
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  bootstrap: [AppComponent],
})
export class AppModule {}

