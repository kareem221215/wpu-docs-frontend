import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, of, tap } from 'rxjs';
import { AuthService } from '../../shared/services/auth.service';
import { ICollege } from '../interfaces/college.interface';

@Injectable({ providedIn: 'root' })
export class CollegesHttpService {
  readonly #authService = inject(AuthService);
  readonly #httpClient = inject(HttpClient);

  readonly #baseUrl = 'http://172.25.3.20/wpu-users/apis/colleges';
  // readonly #baseUrl = 'http://localhost:3000/wpu-users/apis/colleges';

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
