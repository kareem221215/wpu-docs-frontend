import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, of, tap } from 'rxjs';
import { AuthService } from '../../shared/services/auth.service';
import { ICollege } from '../interfaces/college.interface';
import { USERS_SERVICE_URL_TOKEN } from '../../shared/tokens/users-service-url.token';

@Injectable({ providedIn: 'root' })
export class CollegesHttpService {
  readonly #authService = inject(AuthService);
  readonly #httpClient = inject(HttpClient);
  readonly #usersServiceUrl = inject<string>(USERS_SERVICE_URL_TOKEN);

  readonly #baseUrl = `${this.#usersServiceUrl}/colleges`;

  #colleges!: ICollege[];

  fetch$() {
    if (!this.#authService.isAdmin) {
      return of([]);
    }

    if (this.#colleges) {
      return of([...this.#colleges]);
    }

    return this.#httpClient
      .get<ICollege[]>(this.#baseUrl, {
        headers: {
          Authorization: `Bearer ${this.#authService.accessToken}`,
        },
      })
      .pipe(
        tap((colleges) => {
          this.#colleges = colleges;
        }),
        map((colleges) => [...colleges]),
      );
  }
}
