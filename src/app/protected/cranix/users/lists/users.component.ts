import { Component, ChangeDetectionStrategy } from '@angular/core';

//own modules
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { LanguageService } from 'src/app/services/language.service';
import { User } from 'src/app/shared/models/data-model'
import { AuthenticationService } from 'src/app/services/auth.service';
import { SystemService } from 'src/app/services/system.service';
import { PlatformService } from 'src/app/ui/platform.service';
import { UserUiService } from 'src/app/ui/users/user-ui.service';

@Component({
  standalone: false,
  selector: 'cranix-users',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './users.component.html'
})
export class UsersComponent {
  objectKeys: string[] = [
    "id",
    "uid",
    "uuid",
    "surName",
    "givenName",
    "birthDay",
    "password",
    "role",
    "mustChange",
    "classes",
    "emailAddress",
    "telefonNumber",
    "mailAliases",
    "msQuota",
    "fsQuota",
    "msQuotaUsed",
    "fsQuotaUsed",
    "created",
    "modified"
  ];
  newObjectKeys: string[] = [
    "uid",
    "uuid",
    "surName",
    "givenName",
    "birthDay",
    "password",
    "role",
    "mustChange",
    "emailAddress",
    "telefonNumber",
    "mailAliases",
    "msQuota",
    "fsQuota"
  ];
  context;
  defaultMustChange: boolean = true;
  noteUse: boolean = false;

  constructor(
    public authService: AuthenticationService,
    public objectService: GenericObjectService,
    public languageS: LanguageService,
    private systemService: SystemService,
    public platform: PlatformService,
    private userUiService: UserUiService,
  ) {
    this.context = { componentParent: this };
    this.noteUse = this.authService.isAllowed('note.use')
    this.systemService.getSystemConfigValue("DEFAULT_MUST_CHANGE").subscribe(
      (val) => {
        if (val == "no") {
          this.defaultMustChange = false
        }
      }
    )
  }

  async redirectToGroups(user: User) {
    this.objectService.selectedObject = user;
    await this.userUiService.openGroups(user);
  }

  async redirectToEdit(user: User) {
    let action: 'add' | 'modify' = "modify";
    let keys = this.objectKeys
    if (!user) {
      user = new User();
      user.mustChange = this.defaultMustChange;
      delete user.msQuotaUsed;
      delete user.fsQuotaUsed;
      delete user.mailAliases;
      delete user.classes;
      keys = this.newObjectKeys
      action = 'add';
    }
    await this.userUiService.openEdit(user, action, keys);
  }
}
