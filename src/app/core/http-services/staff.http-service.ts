import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { IHttpFetchPayload } from '../../shared/interfaces/http-fetch-payload.interface';
import { IHttpListResponse } from '../../shared/interfaces/http-list-response.interface';
import { AuthService } from '../../shared/services/auth.service';
import { HttpService } from '../../shared/services/http.service';
import { IStaff } from '../interfaces/staff.interface';

@Injectable({ providedIn: 'root' })
export class StaffHttpService {
  readonly #authService = inject(AuthService);
  readonly #httpClient = inject(HttpClient);
  readonly #httpService = inject(HttpService);

  readonly #baseUrl = 'http://172.25.3.20/wpu-users/apis/staff';
  // readonly #baseUrl = 'http://localhost:3000/wpu-users/apis/staff';

  fetch$(payload: IHttpFetchPayload) {
    const params = this.#httpService.fetchPayloadToParams(payload);

    return this.#httpClient.get<IHttpListResponse<IStaff>>(this.#baseUrl, {
      params,
      headers: {
        Authorization: `Bearer ${this.#authService.accessToken}`,
      },
    });
  }
}
