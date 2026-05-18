import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { IHttpFetchPayload } from '../../shared/interfaces/http-fetch-payload.interface';
import { IHttpListResponse } from '../../shared/interfaces/http-list-response.interface';
import { AuthService } from '../../shared/services/auth.service';
import { HttpService } from '../../shared/services/http.service';
import { DOCS_SERVICE_URL_TOKEN } from '../../shared/tokens/docs-service-url.token';
import { IRequestDocument } from '../interfaces/request-document.interface';
import { IRequest } from '../interfaces/request.interface';

@Injectable({ providedIn: 'root' })
export class RequestsHttpService {
  readonly #authService = inject(AuthService);
  readonly #docsServiceUrl = inject<string>(DOCS_SERVICE_URL_TOKEN);
  readonly #httpClient = inject(HttpClient);
  readonly #httpService = inject(HttpService);

  readonly #baseUrl = `${this.#docsServiceUrl}/requests`;

  fetch$(
    payload: IHttpFetchPayload & {
      archived?: boolean;
      collegeIds?: number[];
      notified?: boolean;
      studentIds?: number[];
    },
  ) {
    let params = this.#httpService.fetchPayloadToParams(payload);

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

    return this.#httpClient
      .get<IHttpListResponse<IRequest>>(this.#baseUrl, {
        params,
        headers: {
          Authorization: `Bearer ${this.#authService.accessToken}`,
        },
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

  export$(collegeIds?: number[]) {
    let params = new HttpParams();

    if (collegeIds) {
      params = params.append('collegeIds', collegeIds.join(','));
    }

    return this.#httpClient.get(`${this.#baseUrl}/export`, {
      headers: { Authorization: `Bearer ${this.#authService.accessToken}` },
      params,
      responseType: 'arraybuffer',
    });
  }

  fetchRequestDocuments$(requestId: number) {
    return this.#httpClient
      .get<IRequestDocument[]>(`${this.#baseUrl}/${requestId}/documents`, {
        headers: {
          Authorization: `Bearer ${this.#authService.accessToken}`,
        },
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

    return this.#httpClient.post<void>(
      url,
      {},
      {
        headers: {
          Authorization: `Bearer ${this.#authService.accessToken}`,
        },
      },
    );
  }

  archive$(requestId: number) {
    const url = [this.#baseUrl, requestId, 'archive'].join('/');

    return this.#httpClient.post<void>(
      url,
      {},
      {
        headers: {
          Authorization: `Bearer ${this.#authService.accessToken}`,
        },
      },
    );
  }

  notify$(requestId: number) {
    const url = [this.#baseUrl, requestId, 'notify'].join('/');

    return this.#httpClient.post<void>(
      url,
      {},
      {
        headers: {
          Authorization: `Bearer ${this.#authService.accessToken}`,
        },
      },
    );
  }

  create$(data: { studentId: number; documentIds: number[]; documentNames: string[] }) {
    return this.#httpClient.post<void>(this.#baseUrl, data, {
      headers: {
        Authorization: `Bearer ${this.#authService.accessToken}`,
      },
    });
  }
}
