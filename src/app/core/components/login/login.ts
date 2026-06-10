import { Component, inject } from '@angular/core';
import { ButtonDirective, ButtonIcon, ButtonLabel } from 'primeng/button';
import { Card } from 'primeng/card';
import { GATE_FRONTEND_SERVICE_URL_TOKEN } from '../../../shared/tokens/gate-frontend-service-url.token';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  imports: [Card, ButtonDirective, ButtonIcon, ButtonLabel],
})
export class Login {
  readonly #gateFrontendServiceUrl = inject(GATE_FRONTEND_SERVICE_URL_TOKEN);

  getAuthHref() {
    return `${this.#gateFrontendServiceUrl}?action=login&redirect_to=${window.location.href}`;
  }
}
