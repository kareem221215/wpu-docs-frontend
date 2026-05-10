import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { IHttpFetchPayload } from '../../shared/interfaces/http-fetch-payload.interface';
import { IHttpListResponse } from '../../shared/interfaces/http-list-response.interface';
import { AuthService } from '../../shared/services/auth.service';
import { HttpService } from '../../shared/services/http.service';
import { IRequest } from '../interfaces/request.interface';

@Injectable({ providedIn: 'root' })
export class RequestsHttpService {
  readonly #authService = inject(AuthService);
  readonly #httpClient = inject(HttpClient);
  readonly #httpService = inject(HttpService);

  readonly #baseUrl = 'http://172.25.3.20/wpu-docs/apis/requests';
  // readonly #baseUrl = 'http://localhost:3000/wpu-docs/apis/requests';

  fetch$(payload: IHttpFetchPayload) {
    const params = this.#httpService.fetchPayloadToParams(payload);

    return this.#httpClient.get<IHttpListResponse<IRequest>>(this.#baseUrl, {
      params,
      headers: {
        Authorization: `Bearer ${this.#authService.accessToken}`,
      },
    });
  }

  create$(data: { studentId: number; documentIds: number[]; documentNames: string[] }) {
    return this.#httpClient.post<void>(this.#baseUrl, data, {
      headers: {
        Authorization: `Bearer ${this.#authService.accessToken}`,
      },
    });
  }
}
