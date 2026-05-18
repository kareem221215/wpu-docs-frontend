import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { IHttpFetchPayload } from '../../shared/interfaces/http-fetch-payload.interface';
import { IHttpListResponse } from '../../shared/interfaces/http-list-response.interface';
import { HttpService } from '../../shared/services/http.service';
import { USERS_SERVICE_URL_TOKEN } from '../../shared/tokens/users-service-url.token';
import { IStaff } from '../interfaces/staff.interface';

@Injectable({ providedIn: 'root' })
export class StaffHttpService {
  readonly #httpClient = inject(HttpClient);
  readonly #httpService = inject(HttpService);
  readonly #usersServiceUrl = inject<string>(USERS_SERVICE_URL_TOKEN);

  readonly #baseUrl = `${this.#usersServiceUrl}/staff`;

  fetch$(payload: IHttpFetchPayload) {
    const params = this.#httpService.fetchPayloadToParams(payload);

    return this.#httpClient.get<IHttpListResponse<IStaff>>(this.#baseUrl, {
      params,
    });
  }
}
