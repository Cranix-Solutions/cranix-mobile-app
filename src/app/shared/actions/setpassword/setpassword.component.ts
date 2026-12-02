import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { ModalController } from '@ionic/angular/lazy';
import { SystemService } from 'src/app/services/system.service';
import { AuthenticationService } from 'src/app/services/auth.service';

@Component({
  standalone: false,
    selector: 'cranix-setpassword',
  templateUrl: './setpassword.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./setpassword.component.scss'],
})
export class SetpasswordComponent implements OnInit {

  setPassword = {
    mustChange: true,
    password: "",
    password2:""
  }

  @Input() type;
  constructor(
    public modalController: ModalController,
    public systemService: SystemService,
    public authService: AuthenticationService
  ) {
    console.log('type is:', this.type);
    this.systemService.getSystemConfigValue("DEFAULT_MUST_CHANGE").subscribe(
      (val) => {
        console.log(val)
        if( val == "no"){
        this.setPassword.mustChange = false
      }}
    )
  }

  ngOnInit() {
  }

  onSubmit() {
    this.modalController.dismiss(this.setPassword);
  }

}
