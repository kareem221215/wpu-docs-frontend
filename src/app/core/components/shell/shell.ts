import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLinkWithHref, RouterOutlet } from '@angular/router';
import { ButtonDirective, ButtonIcon, ButtonLabel } from 'primeng/button';
import { AuthService } from '../../../shared/services/auth.service';

@Component({
  selector: 'app-shell',
  templateUrl: './shell.html',
  imports: [ButtonDirective, ButtonIcon, ButtonLabel, RouterLinkWithHref, RouterOutlet],
})
export class Shell {
  readonly #authService = inject(AuthService);

  readonly isAdmin = toSignal(this.#authService.isAdmin$);
}
