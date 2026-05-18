import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from '../../shared/services/auth.service';
import { DOCS_SERVICE_URL_TOKEN } from '../../shared/tokens/docs-service-url.token';
import { IStats } from '../interfaces/stats.interface';

@Injectable({ providedIn: 'root' })
export class StatsHttpService {
  readonly #authService = inject(AuthService);
  readonly #docsServiceUrl = inject<string>(DOCS_SERVICE_URL_TOKEN);
  readonly #httpClient = inject(HttpClient);

  readonly #baseUrl = `${this.#docsServiceUrl}/wpu-docs/apis/stats`;

  fetch$() {
    return this.#httpClient.get<IStats>(this.#baseUrl, {
      headers: {
        Authorization: `Bearer ${this.#authService.accessToken}`,
      },
    });
  }
}
