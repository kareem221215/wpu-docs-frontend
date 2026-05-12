import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLinkWithHref, RouterOutlet } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonDirective, ButtonIcon, ButtonLabel } from 'primeng/button';
import { ConfirmPopup } from 'primeng/confirmpopup';
import { DialogService } from 'primeng/dynamicdialog';
import { Toast } from 'primeng/toast';
import { AuthService } from './shared/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [
    ButtonDirective,
    ButtonIcon,
    ButtonLabel,
    ConfirmPopup,
    RouterLinkWithHref,
    RouterOutlet,
    Toast,
  ],
  templateUrl: './app.html',
  styles: ':host { display: contents; }',
  providers: [MessageService, ConfirmationService, DialogService],
})
export class App {
  readonly #authService = inject(AuthService);

  readonly isAuthed = toSignal(this.#authService.isAuthenticated$);

  getAuthHref(login: boolean) {
    const baseUrl = `http://172.25.3.20/wpu-users?`;
    const redirectParam = `redirect_to=${window.location.href}`;

    if (!login) {
      return baseUrl + `logout=true&${redirectParam}`;
    }

    return `${baseUrl}${redirectParam}`;
  }

  logout() {
    this.#authService.resetAccessToken();
  }
}
