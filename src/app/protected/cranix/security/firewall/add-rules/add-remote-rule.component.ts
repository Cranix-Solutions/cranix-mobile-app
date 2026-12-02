import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { RemoteRule } from 'src/app/shared/models/secutiry-model';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { ModalController } from '@ionic/angular/lazy';
import { SecurityService } from 'src/app/services/security-service';
import { AuthenticationService } from 'src/app/services/auth.service';

@Component({
  standalone: false,
  selector: 'cranix-add-remote-rule',
  templateUrl: './add-remote-rule.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./add-remote-rule.component.scss'],
})
export class AddRemoteRuleComponent implements OnInit {

  rule: RemoteRule = new RemoteRule();
  deviceIps: any[] = [];
  selectedDevice: any;
  constructor(
    public authService: AuthenticationService,
    public objectService: GenericObjectService,
    public securityService: SecurityService,
    public modalCtrl: ModalController
  ) {
    for (let dev of this.objectService.allObjects['device']) {
      this.deviceIps.push({ key: dev.id, name: dev.name })
    }
  }

  ruleTypeChanged() { }
  ngOnInit() { }

  addRemoteRule() {
    this.securityService.addRemoteRule({
      ext: this.rule.ext,
      id: this.selectedDevice.id,
      name: this.selectedDevice.name,
      port: this.rule.port
    });
    this.modalCtrl.dismiss('success');
  }
}
