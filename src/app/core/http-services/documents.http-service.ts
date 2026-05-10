import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from '../../shared/services/auth.service';
import { IDocument } from '../interfaces/document.interface';

@Injectable({ providedIn: 'root' })
export class DocumentsHttpService {
  readonly #authService = inject(AuthService);
  readonly #httpClient = inject(HttpClient);

  readonly #baseUrl = 'http://172.25.3.20/wpu-docs/apis/documents';
  // readonly #baseUrl = 'http://localhost:3000/wpu-docs/apis/documents';

  fetch$() {
    return this.#httpClient.get<IDocument[]>(this.#baseUrl, {
      headers: {
        Authorization: `Bearer ${this.#authService.accessToken}`,
      },
    });
  }
}
