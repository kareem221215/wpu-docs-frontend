import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from '../../shared/services/auth.service';
import { IStats } from '../interfaces/stats.interface';

@Injectable({ providedIn: 'root' })
export class StatsHttpService {
  readonly #authService = inject(AuthService);
  readonly #httpClient = inject(HttpClient);

  readonly #baseUrl = 'http://172.25.3.20/wpu-docs/apis/stats';
  // readonly #baseUrl = 'http://localhost:3000/wpu-docs/apis/stats';

  fetch$() {
    return this.#httpClient.get<IStats>(this.#baseUrl, {
      headers: {
        Authorization: `Bearer ${this.#authService.accessToken}`,
      },
    });
  }
}
