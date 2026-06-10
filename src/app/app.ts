import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLinkWithHref, RouterOutlet } from '@angular/router';
import { ButtonDirective, ButtonIcon, ButtonLabel } from 'primeng/button';
import { ConfirmPopup } from 'primeng/confirmpopup';
import { Toast } from 'primeng/toast';
import { AuthService } from './shared/services/auth.service';
import { GATE_FRONTEND_SERVICE_URL_TOKEN } from './shared/tokens/gate-frontend-service-url.token';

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
  readonly #gateFrontendServiceUrl = inject(GATE_FRONTEND_SERVICE_URL_TOKEN);

  readonly isAuthed = toSignal(this.#authService.isAuthenticated$);

  getAuthHref(login: boolean) {
    const url = new URL(`${this.#gateFrontendServiceUrl}`);
    url.searchParams.append('action', login ? 'login' : 'logout');
    url.searchParams.append('redirect_to', window.location.href);

    return url.href;
  }

  logout() {
    this.#authService.resetAccessToken();
  }
}
