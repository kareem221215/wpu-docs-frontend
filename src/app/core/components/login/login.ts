import { Component, inject } from '@angular/core';
import { ButtonDirective, ButtonIcon, ButtonLabel } from 'primeng/button';
import { Card } from 'primeng/card';
import { USERS_FRONTEND_SERVICE_URL_TOKEN } from '../../../shared/tokens/users-frontend-service-url.token';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  imports: [Card, ButtonDirective, ButtonIcon, ButtonLabel],
})
export class Login {
  readonly #usersFrontendServiceUrl = inject<string>(USERS_FRONTEND_SERVICE_URL_TOKEN);

  getAuthHref() {
    return `${this.#usersFrontendServiceUrl}/login?redirect_to=${window.location.href}`;
  }
}
