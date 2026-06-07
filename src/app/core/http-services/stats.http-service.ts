import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { DOCS_SERVICE_URL_TOKEN } from '../../shared/tokens/docs-service-url.token';
import { IStats } from '../interfaces/stats.interface';

@Injectable({ providedIn: 'root' })
export class StatsHttpService {
  readonly #docsServiceUrl = inject<string>(DOCS_SERVICE_URL_TOKEN);
  readonly #httpClient = inject(HttpClient);

  readonly #baseUrl = `${this.#docsServiceUrl}/apis/stats`;

  fetch$() {
    return this.#httpClient.get<IStats>(this.#baseUrl);
  }
}
