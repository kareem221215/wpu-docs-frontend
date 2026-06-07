import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLinkWithHref, RouterOutlet } from '@angular/router';
import { ButtonDirective, ButtonIcon, ButtonLabel } from 'primeng/button';
import { ConfirmPopup } from 'primeng/confirmpopup';
import { Toast } from 'primeng/toast';
import { AuthService } from './shared/services/auth.service';
import { USERS_FRONTEND_SERVICE_URL_TOKEN } from './shared/tokens/users-frontend-service-url.token';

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
})
export class App {
  readonly #authService = inject(AuthService);
  readonly #usersFrontendServiceUrl = inject<string>(USERS_FRONTEND_SERVICE_URL_TOKEN);

  readonly isAuthed = toSignal(this.#authService.isAuthenticated$);

  getAuthHref(login: boolean) {
    const baseUrl = `${this.#usersFrontendServiceUrl}/login?`;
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
