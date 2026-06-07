import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CACHE_HTTP_CONTEXT_TOKEN } from '../../shared/http-context-tokens/cache.http-context-token';
import { IHttpFetchPayload } from '../../shared/interfaces/http-fetch-payload.interface';
import { IHttpListResponse } from '../../shared/interfaces/http-list-response.interface';
import { HttpService } from '../../shared/services/http.service';
import { USERS_APIS_SERVICE_URL_TOKEN } from '../../shared/tokens/users-apis-service-url.token';
import { IStaff } from '../interfaces/staff.interface';

@Injectable({ providedIn: 'root' })
export class StaffHttpService {
  readonly #httpClient = inject(HttpClient);
  readonly #httpService = inject(HttpService);
  readonly #usersApisServiceUrl = inject<string>(USERS_APIS_SERVICE_URL_TOKEN);

  readonly #baseUrl = `${this.#usersApisServiceUrl}/staff`;

  fetch$(payload: IHttpFetchPayload) {
    const params = this.#httpService.fetchPayloadToParams(payload);

    return this.#httpClient.get<IHttpListResponse<IStaff>>(this.#baseUrl, {
      params,
      context: new HttpContext().set(CACHE_HTTP_CONTEXT_TOKEN, true),
    });
  }
}
