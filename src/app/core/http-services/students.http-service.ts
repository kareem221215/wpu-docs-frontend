import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CACHE_HTTP_CONTEXT_TOKEN } from '../../shared/http-context-tokens/cache.http-context-token';
import { IHttpFetchPayload } from '../../shared/interfaces/http-fetch-payload.interface';
import { IHttpListResponse } from '../../shared/interfaces/http-list-response.interface';
import { HttpService } from '../../shared/services/http.service';
import { DOCS_APIS_SERVICE_URL_TOKEN } from '../../shared/tokens/docs-apis-service-url.token';
import { IStudent } from '../interfaces/student.interface';

@Injectable({ providedIn: 'root' })
export class StudentsHttpService {
  readonly #docsApisServiceUrl = inject<string>(DOCS_APIS_SERVICE_URL_TOKEN);
  readonly #httpClient = inject(HttpClient);
  readonly #httpService = inject(HttpService);

  readonly #baseUrl = `${this.#docsApisServiceUrl}/students`;

  fetch$(payload: IHttpFetchPayload & { collegeIds?: number[] }) {
    let params = this.#httpService.fetchPayloadToParams(payload);

    if (payload.collegeIds) {
      params = params.append('collegeIds', payload.collegeIds.join(','));
    }

    return this.#httpClient.get<IHttpListResponse<IStudent>>(this.#baseUrl, {
      params,
      context: new HttpContext().set(CACHE_HTTP_CONTEXT_TOKEN, true),
    });
  }

  fetchById$(id: number) {
    return this.#httpClient.get<IStudent>(`${this.#baseUrl}/${id}`, {
      context: new HttpContext().set(CACHE_HTTP_CONTEXT_TOKEN, true),
    });
  }
}
