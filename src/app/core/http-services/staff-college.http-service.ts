import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { DOCS_APIS_SERVICE_URL_TOKEN } from '../../shared/tokens/docs-apis-service-url.token';
import { IStaffCollege } from '../interfaces/staff-college.interface';

@Injectable({ providedIn: 'root' })
export class StaffCollegeHttpService {
  readonly #docsApisServiceUrl = inject<string>(DOCS_APIS_SERVICE_URL_TOKEN);
  readonly #httpClient = inject(HttpClient);

  readonly #baseUrl = `${this.#docsApisServiceUrl}/staff-college`;

  create$(data: { collegeId: number; staffId: number }) {
    return this.#httpClient.post<void>(this.#baseUrl, data);
  }

  delete$(collegeId: number, staffId: number) {
    return this.#httpClient.delete<void>(`${this.#baseUrl}/${collegeId}/${staffId}`);
  }

  fetch$() {
    return this.#httpClient.get<IStaffCollege[]>(this.#baseUrl);
  }
}
