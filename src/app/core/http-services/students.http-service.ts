import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { IHttpFetchPayload } from '../../shared/interfaces/http-fetch-payload.interface';
import { IHttpListResponse } from '../../shared/interfaces/http-list-response.interface';
import { AuthService } from '../../shared/services/auth.service';
import { HttpService } from '../../shared/services/http.service';
import { DOCS_SERVICE_URL_TOKEN } from '../../shared/tokens/docs-service-url.token';
import { IStudent } from '../interfaces/student.interface';

@Injectable({ providedIn: 'root' })
export class StudentsHttpService {
  readonly #authService = inject(AuthService);
  readonly #docsServiceUrl = inject<string>(DOCS_SERVICE_URL_TOKEN);
  readonly #httpClient = inject(HttpClient);
  readonly #httpService = inject(HttpService);

  readonly #baseUrl = `${this.#docsServiceUrl}/students`;

  fetch$(payload: IHttpFetchPayload & { collegeIds?: number[] }) {
    let params = this.#httpService.fetchPayloadToParams(payload);

    if (payload.collegeIds) {
      params = params.append('collegeIds', payload.collegeIds.join(','));
    }

    return this.#httpClient.get<IHttpListResponse<IStudent>>(this.#baseUrl, {
      params,
      headers: {
        Authorization: `Bearer ${this.#authService.accessToken}`,
      },
    });
  }

  fetchById$(id: number) {
    return this.#httpClient.get<IStudent>(`${this.#baseUrl}/${id}`, {
      headers: {
        Authorization: `Bearer ${this.#authService.accessToken}`,
      },
    });
  }
}
