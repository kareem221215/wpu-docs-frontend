import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { CACHE_HTTP_CONTEXT_TOKEN } from '../../shared/http-context-tokens/cache.http-context-token';
import { IHttpFetchPayload } from '../../shared/interfaces/http-fetch-payload.interface';
import { IHttpListResponse } from '../../shared/interfaces/http-list-response.interface';
import { HttpService } from '../../shared/services/http.service';
import { DOCS_APIS_SERVICE_URL_TOKEN } from '../../shared/tokens/docs-apis-service-url.token';
import { IRequestDocumentCreate } from '../interfaces/request-document-create.interface';
import { IRequestDocument } from '../interfaces/request-document.interface';
import { IRequest } from '../interfaces/request.interface';

interface IRequestsHttpFetchPayload {
  readonly archived?: boolean;
  readonly collegeIds?: number[];
  readonly notified?: boolean;
  readonly studentIds?: number[];
}

@Injectable({ providedIn: 'root' })
export class RequestsHttpService {
  readonly #docsApisServiceUrl = inject<string>(DOCS_APIS_SERVICE_URL_TOKEN);
  readonly #httpClient = inject(HttpClient);
  readonly #httpService = inject(HttpService);

  readonly #baseUrl = `${this.#docsApisServiceUrl}/requests`;

  fetch$(payload: IHttpFetchPayload & IRequestsHttpFetchPayload) {
    const params = this.#handleRequestsHttpFetchPayload(
      this.#httpService.fetchPayloadToParams(payload),
      payload,
    );

    return this.#httpClient
      .get<IHttpListResponse<IRequest>>(this.#baseUrl, {
        params,
      })
      .pipe(
        map(({ data, total }) => ({
          data: data.map(({ createdAt, notifiedAt, archivedAt, ...request }) => ({
            ...request,
            createdAt: new Date(createdAt),
            archivedAt: archivedAt ? new Date(archivedAt) : null,
            notifiedAt: notifiedAt ? new Date(notifiedAt) : null,
          })),
          total,
        })),
      );
  }

  export$(payload: IRequestsHttpFetchPayload) {
    const params = this.#handleRequestsHttpFetchPayload(new HttpParams(), payload);

    return this.#httpClient.get(`${this.#baseUrl}/export`, {
      params,
      responseType: 'arraybuffer',
    });
  }

  fetchRequestDocuments$(requestId: number) {
    return this.#httpClient
      .get<IRequestDocument[]>(`${this.#baseUrl}/${requestId}/documents`, {
        context: new HttpContext().set(CACHE_HTTP_CONTEXT_TOKEN, true),
      })
      .pipe(
        map((documents) =>
          documents.map(({ createdAt, updatedAt, ...document }) => ({
            ...document,
            createdAt: new Date(createdAt),
            updatedAt: new Date(updatedAt),
          })),
        ),
      );
  }

  receiveRequestDocument$(requestId: number, requestDocumentId: number) {
    const url = [this.#baseUrl, requestId, 'documents', requestDocumentId, 'receive'].join('/');

    return this.#httpClient.post<void>(url, {});
  }

  archive$(requestId: number) {
    const url = [this.#baseUrl, requestId, 'archive'].join('/');

    return this.#httpClient.post<void>(url, {});
  }

  delete$(requestId: number) {
    const url = [this.#baseUrl, requestId].join('/');

    return this.#httpClient.delete<void>(url);
  }

  notify$(requestId: number) {
    const url = [this.#baseUrl, requestId, 'notify'].join('/');

    return this.#httpClient.post<void>(url, {});
  }

  create$(data: { studentId: number; documents: IRequestDocumentCreate[] }) {
    return this.#httpClient.post<void>(this.#baseUrl, data);
  }

  #handleRequestsHttpFetchPayload(params: HttpParams, payload: IRequestsHttpFetchPayload) {
    if (payload.collegeIds) {
      params = params.append('collegeIds', payload.collegeIds.join(','));
    }

    if (payload.studentIds) {
      params = params.append('studentIds', payload.studentIds.join(','));
    }

    if (payload.archived !== undefined) {
      params = params.append('archived', payload.archived);
    }

    if (payload.notified !== undefined) {
      params = params.append('notified', payload.notified);
    }

    return params;
  }
}
