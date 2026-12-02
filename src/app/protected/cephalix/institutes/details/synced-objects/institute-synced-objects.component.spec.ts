import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular/lazy';

import { InstituteSyncedObjectsComponent } from './institute-synced-objects.component';

describe('InstituteSyncedObjectsComponent', () => {
  let component: InstituteSyncedObjectsComponent;
  let fixture: ComponentFixture<InstituteSyncedObjectsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ InstituteSyncedObjectsComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(InstituteSyncedObjectsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
