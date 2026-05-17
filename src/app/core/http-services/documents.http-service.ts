import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, of, tap } from 'rxjs';
import { AuthService } from '../../shared/services/auth.service';
import { IDocument } from '../interfaces/document.interface';

@Injectable({ providedIn: 'root' })
export class DocumentsHttpService {
  readonly #authService = inject(AuthService);
  readonly #httpClient = inject(HttpClient);

  readonly #baseUrl = 'http://172.25.3.20/wpu-docs/apis/documents';
  // readonly #baseUrl = 'http://localhost:3000/wpu-docs/apis/documents';

  #documents!: IDocument[];

  fetch$() {
    if (this.#documents) {
      return of([...this.#documents]);
    }

    return this.#httpClient
      .get<IDocument[]>(this.#baseUrl, {
        headers: {
          Authorization: `Bearer ${this.#authService.accessToken}`,
        },
      })
      .pipe(
        tap((documents) => {
          this.#documents = documents;
        }),
        map((documents) => [...documents]),
      );
  }
}
