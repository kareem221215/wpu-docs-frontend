import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { Badge } from 'primeng/badge';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { DialogService } from 'primeng/dynamicdialog';
import { Paginator, PaginatorState } from 'primeng/paginator';
import { finalize } from 'rxjs';
import { IHttpListResponse } from '../../../shared/interfaces/http-list-response.interface';
import { RequestsHttpService } from '../../http-services/requests.http-service';
import { IRequest } from '../../interfaces/request.interface';
import { RequestForm } from '../request-form/request-form';
import { RequestComponent } from '../request/request';

@Component({
  selector: 'app-request-list',
  templateUrl: './request-list.html',
  imports: [Button, Card, Paginator, Badge],
})
export class RequestList implements OnInit {
  readonly #dialogService = inject(DialogService);
  readonly #requestsHttpService = inject(RequestsHttpService);

  readonly pageSize = 8;

  readonly currentPage = signal(0);
  readonly loading = signal(true);
  readonly requests = signal<IHttpListResponse<IRequest>>({ data: [], total: 0 });

  @ViewChild('paginatorEl') paginatorEl!: Paginator;

  ngOnInit(): void {
    this.fetch();
  }

  fetch() {
    this.loading.set(true);

    this.#requestsHttpService
      .fetch$({ skip: this.currentPage() * this.pageSize, take: this.pageSize })
      .pipe(
        finalize(() => {
          this.loading.set(false);
        }),
      )
      .subscribe((requests) => {
        this.requests.set(requests);
      });
  }

  onPageChange({ page }: PaginatorState) {
    this.currentPage.set(page ?? 0);

    this.fetch();
  }

  openRequestFormDialog() {
    const ref = this.#dialogService.open(RequestForm, {
      closeOnEscape: true,
      dismissableMask: true,
      draggable: false,
      resizable: false,
      showHeader: false,
      width: '48rem',
      closable: false,
    })!;

    ref.onClose.subscribe((payload: boolean) => {
      if (payload) {
        this.fetch();
      }
    });
  }

  openRequestViewDialog(request: IRequest) {
    const ref = this.#dialogService.open(RequestComponent, {
      closeOnEscape: true,
      dismissableMask: true,
      draggable: false,
      resizable: false,
      showHeader: false,
      width: '48rem',
      closable: false,
      inputValues: { request },
    })!;

    ref.onClose.subscribe((payload: boolean) => {
      if (payload) {
        this.fetch();
      }
    });
  }

  getBadgeSeverity({ documentCount, notified, receivedDocumentCount }: IRequest) {
    if (!notified) {
      return 'danger';
    }

    if (!receivedDocumentCount) {
      return 'warn';
    }

    if (documentCount !== receivedDocumentCount) {
      return 'info';
    }

    return;
  }
}
