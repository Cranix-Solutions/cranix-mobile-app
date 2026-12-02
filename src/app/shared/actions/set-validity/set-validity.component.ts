import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ModalController } from '@ionic/angular/lazy';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { AuthenticationService } from 'src/app/services/auth.service';

@Component({
  standalone: false,
    selector: 'cranix-set-validity',
  templateUrl: './set-validity.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./set-validity.component.scss'],
})
export class SetValidityComponent implements OnInit {

  institute = {
    "id" : 0,
    "validity" : new Date()
  }
  inactive = false
  @Input() objectIds;
  constructor(
    public modalController: ModalController,
    public authService: AuthenticationService,
    public objectService: GenericObjectService
  ) { }

  ngOnInit() {}

  async onSubmit() {
    this.inactive = true
    for( let id of this.objectIds ) {
      this.institute.id = id;
      this.objectService.modifyObject(this.institute,'institute').subscribe(
        (val) => { this.objectService.responseMessage(val) }
      )
    }
    await new Promise(f => setTimeout(f, 4000));
    this.objectService.getAllObject('institute')
    this.modalController.dismiss()
  }
}
