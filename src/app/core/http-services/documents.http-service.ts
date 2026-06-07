import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CACHE_HTTP_CONTEXT_TOKEN } from '../../shared/http-context-tokens/cache.http-context-token';
import { DOCS_APIS_SERVICE_URL_TOKEN } from '../../shared/tokens/docs-apis-service-url.token';
import { IDocument } from '../interfaces/document.interface';

@Injectable({ providedIn: 'root' })
export class DocumentsHttpService {
  readonly #docsApisServiceUrl = inject<string>(DOCS_APIS_SERVICE_URL_TOKEN);
  readonly #httpClient = inject(HttpClient);

  readonly #baseUrl = `${this.#docsApisServiceUrl}/documents`;

  fetch$() {
    return this.#httpClient.get<IDocument[]>(this.#baseUrl, {
      context: new HttpContext().set(CACHE_HTTP_CONTEXT_TOKEN, true),
    });
  }
}
