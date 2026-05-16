import { Component, inject, signal, ViewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AutoComplete, AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { Button, ButtonDirective, ButtonIcon, ButtonLabel } from 'primeng/button';
import { DialogService } from 'primeng/dynamicdialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { Paginator } from 'primeng/paginator';
import { Select } from 'primeng/select';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { finalize } from 'rxjs';
import { IHttpListResponse } from '../../../shared/interfaces/http-list-response.interface';
import { AuthService } from '../../../shared/services/auth.service';
import { CollegesHttpService } from '../../http-services/colleges.http-service';
import { RequestsHttpService } from '../../http-services/requests.http-service';
import { StudentsHttpService } from '../../http-services/students.http-service';
import { IRequest } from '../../interfaces/request.interface';
import { IStudent } from '../../interfaces/student.interface';
import { RequestComponent } from '../request/request';

@Component({
  selector: 'app-request-list',
  templateUrl: './request-list.html',
  styles: ':host { display: contents; }',
  imports: [
    AutoComplete,
    Button,
    ButtonDirective,
    ButtonIcon,
    ButtonLabel,
    IconField,
    InputIcon,
    Select,
    TableModule,
  ],
})
export class RequestList {
  readonly #authService = inject(AuthService);
  readonly #collegesHttpService = inject(CollegesHttpService);
  readonly #confirmationService = inject(ConfirmationService);
  readonly #dialogService = inject(DialogService);
  readonly #messageService = inject(MessageService);
  readonly #requestsHttpService = inject(RequestsHttpService);
  readonly #studentsHttpService = inject(StudentsHttpService);

  readonly isAdmin = toSignal(this.#authService.isAdmin$);
  readonly pageSize = 8;

  readonly currentPage = signal(0);
  readonly loading = signal(true);
  readonly requests = signal<IHttpListResponse<IRequest>>({ data: [], total: 0 });
  readonly students = signal<IStudent[]>([]);

  readonly colleges = toSignal(this.#collegesHttpService.fetch$(), { initialValue: [] });

  @ViewChild('paginatorEl') paginatorEl!: Paginator;

  readonly #search = {
    collegeIds: undefined as number[] | undefined,
    studentIds: undefined as number[] | undefined,
    skip: 0,
    take: this.pageSize,
  };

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

  onLazyLoad({ first }: TableLazyLoadEvent) {
    this.#search.skip = first || 0;

    this.fetch();
  }

  fetch() {
    this.loading.set(true);

    this.#requestsHttpService
      .fetch$(this.#search)
      .pipe(
        finalize(() => {
          this.loading.set(false);
        }),
      )
      .subscribe((requests) => {
        this.requests.set(requests);
      });
  }

  export() {
    this.#requestsHttpService.export$(this.#search.collegeIds).subscribe((file) => {
      const url = window.URL.createObjectURL(new Blob([file]));
      const link = document.createElement('a');

      link.href = url;
      link.setAttribute('download', 'الطلبات.xlsx');

      document.body.appendChild(link);

      link.click();

      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);
    });
  }

  onCollegeChange(collegeId: number | null) {
    this.#search.collegeIds = collegeId ? [collegeId] : undefined;
    this.#search.skip = 0;

    this.fetch();
  }

  onSearchStudent({ query }: AutoCompleteCompleteEvent) {
    this.#studentsHttpService.fetch$({ searchTxt: query, take: 5 }).subscribe(({ data }) => {
      this.students.set(data);
    });
  }

  onSelectStudent({ userId }: IStudent) {
    this.#search.studentIds = userId ? [userId] : undefined;
    this.#search.skip = 0;

    this.fetch();
  }

  onClearStudent() {
    this.#search.studentIds = undefined;
    this.#search.skip = 0;

    this.fetch();
  }

  archive(evt: MouseEvent, request: IRequest) {
    this.#confirmationService.confirm({
      acceptLabel: 'نعم',
      rejectLabel: 'لا',
      message: `هل أنت متأكد من أرشفة الطلب؟`,
      icon: 'pi pi-exclamation-circle',
      target: evt.target as EventTarget,
      rejectButtonProps: {
        severity: 'secondary',
      },
      acceptButtonProps: {
        severity: 'danger',
      },
      accept: () => {
        this.#requestsHttpService.receiveRequestDocuments$(request.requestId).subscribe(() => {
          this.fetch();

          this.#messageService.add({
            closable: true,
            detail: `تمت أرشفة الطلب بنجاح`,
            severity: 'success',
            summary: 'نجاح',
          });
        });
      },
    });
  }
}
