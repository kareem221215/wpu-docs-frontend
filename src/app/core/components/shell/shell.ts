import { Component } from '@angular/core';
import { RouterLinkWithHref, RouterOutlet } from '@angular/router';
import { ButtonDirective, ButtonIcon, ButtonLabel } from 'primeng/button';
import { RequireRolesDirective } from '../../../shared/directives/require-roles/require-roles.directive';
import { UserRoleEnum } from '../../../shared/enums/user-role.enum';

@Component({
  selector: 'app-shell',
  templateUrl: './shell.html',
  imports: [
    ButtonDirective,
    ButtonIcon,
    ButtonLabel,
    RequireRolesDirective,
    RouterLinkWithHref,
    RouterOutlet,
  ],
})
export class Shell {
  readonly adminRoles = [UserRoleEnum.ADMIN, UserRoleEnum.DOCS_ADMIN];
}
