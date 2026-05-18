import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, of, tap } from 'rxjs';
import { AuthService } from '../../shared/services/auth.service';
import { DOCS_SERVICE_URL_TOKEN } from '../../shared/tokens/docs-service-url.token';
import { IDocument } from '../interfaces/document.interface';

@Injectable({ providedIn: 'root' })
export class DocumentsHttpService {
  readonly #authService = inject(AuthService);
  readonly #docsServiceUrl = inject<string>(DOCS_SERVICE_URL_TOKEN);
  readonly #httpClient = inject(HttpClient);

  readonly #baseUrl = `${this.#docsServiceUrl}/documents`;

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
