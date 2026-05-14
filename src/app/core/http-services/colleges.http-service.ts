import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from '../../shared/services/auth.service';
import { ICollege } from '../interfaces/college.interface';
import { of, switchMap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CollegesHttpService {
  readonly #authService = inject(AuthService);
  readonly #httpClient = inject(HttpClient);

  readonly #baseUrl = 'http://172.25.3.20/wpu-users/apis/colleges';
  // readonly #baseUrl = 'http://localhost:3000/wpu-users/apis/colleges';

  fetch$() {
    if (!this.#authService.isAdmin) {
      return of([]);
    }

    return this.#httpClient.get<ICollege[]>(this.#baseUrl, {
      headers: {
        Authorization: `Bearer ${this.#authService.accessToken}`,
      },
    });
  }
}
