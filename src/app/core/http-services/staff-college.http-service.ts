import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from '../../shared/services/auth.service';
import { DOCS_SERVICE_URL_TOKEN } from '../../shared/tokens/docs-service-url.token';
import { IStaffCollege } from '../interfaces/staff-college.interface';

@Injectable({ providedIn: 'root' })
export class StaffCollegeHttpService {
  readonly #authService = inject(AuthService);
  readonly #docsServiceUrl = inject<string>(DOCS_SERVICE_URL_TOKEN);
  readonly #httpClient = inject(HttpClient);

  readonly #baseUrl = `${this.#docsServiceUrl}/staff-college`;

  create$(data: { collegeId: number; staffId: number }) {
    return this.#httpClient.post<void>(this.#baseUrl, data, {
      headers: {
        Authorization: `Bearer ${this.#authService.accessToken}`,
      },
    });
  }

  delete$(collegeId: number, staffId: number) {
    return this.#httpClient.delete<void>(`${this.#baseUrl}/${collegeId}/${staffId}`, {
      headers: {
        Authorization: `Bearer ${this.#authService.accessToken}`,
      },
    });
  }

  fetch$() {
    return this.#httpClient.get<IStaffCollege[]>(this.#baseUrl, {
      headers: {
        Authorization: `Bearer ${this.#authService.accessToken}`,
      },
    });
  }
}
