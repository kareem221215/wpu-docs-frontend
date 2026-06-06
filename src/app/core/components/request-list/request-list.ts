import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AutoComplete, AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { Button } from 'primeng/button';
import { DialogService } from 'primeng/dynamicdialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { Select } from 'primeng/select';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { finalize, map, switchMap } from 'rxjs';
import { IHttpListResponse } from '../../../shared/interfaces/http-list-response.interface';
import { AuthService } from '../../../shared/services/auth.service';
import { CollegesHttpService } from '../../http-services/colleges.http-service';
import { RequestsHttpService } from '../../http-services/requests.http-service';
import { StudentsHttpService } from '../../http-services/students.http-service';
import { IRequest } from '../../interfaces/request.interface';
import { IStudent } from '../../interfaces/student.interface';
import { RequestsService } from '../../services/requests.service';
import { RequestComponent } from '../request/request';

@Component({
  selector: 'app-request-list',
  templateUrl: './request-list.html',
  styles: ':host { display: contents; }',
  imports: [AutoComplete, Button, FormsModule, IconField, InputIcon, Select, TableModule],
})
export class RequestList {
  readonly #activatedRoute = inject(ActivatedRoute);
  readonly #authService = inject(AuthService);
  readonly #collegesHttpService = inject(CollegesHttpService);
  readonly #dialogService = inject(DialogService);
  readonly #requestsHttpService = inject(RequestsHttpService);
  readonly #requestsService = inject(RequestsService);
  readonly #router = inject(Router);
  readonly #studentsHttpService = inject(StudentsHttpService);

  readonly pageSize = 8;

  readonly loading = signal(true);
  readonly requests = signal<IHttpListResponse<IRequest>>({ data: [], total: 0 });
  readonly searchTxt = signal('');
  readonly skip = signal(0);
  readonly students = signal<IStudent[]>([]);

  readonly colleges = toSignal(this.#collegesHttpService.fetch$(), { initialValue: [] });
  readonly isAdmin = toSignal(this.#authService.isAdmin$);
  readonly isSuperAdmin = toSignal(this.#authService.isSuperAdmin$);

  readonly #search = {
    archived: undefined as boolean | undefined,
    notified: undefined as boolean | undefined,
  };

  collegeId: number | null = null;
  student: IStudent | null = null;

  constructor() {
    let first = true;

    this.#activatedRoute.queryParams
      .pipe(takeUntilDestroyed())
      .subscribe(({ archived, collegeId, notified, skip, studentId }) => {
        this.collegeId = collegeId ? +collegeId : null;
        this.#search.archived = archived ? archived === 'true' : undefined;
        this.#search.notified = notified ? notified === 'true' : undefined;

        this.skip.set(skip ? +skip : 0);

        if (studentId) {
          if (first) {
            this.#studentsHttpService.fetchById$(+studentId).subscribe((student) => {
              this.student = student;

              this.fetch();
            });
          } else {
            this.fetch();
          }
        } else {
          this.student = null;

          this.fetch();
        }

        first = false;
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

  onLazyLoad({ first = 0 }: TableLazyLoadEvent) {
    this.#router.navigate([], {
      queryParams: { skip: first || undefined },
      queryParamsHandling: 'merge',
    });
  }

  fetch() {
    this.loading.set(true);

    this.#requestsHttpService
      .fetch$({
        ...this.#search,
        collegeIds: this.collegeId ? [this.collegeId] : undefined,
        skip: this.skip(),
        studentIds: this.student ? [this.student.studentId] : undefined,
        take: this.pageSize,
      })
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
    this.#requestsHttpService.export$(this.#search).subscribe((file) => {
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

  onSearchStudent({ query }: AutoCompleteCompleteEvent) {
    this.#studentsHttpService.fetch$({ searchTxt: query, take: 5 }).subscribe(({ data }) => {
      this.students.set([...data]);
    });
  }

  onSearch(prop: 'collegeId' | 'studentId', val?: number) {
    this.#router.navigate([], {
      queryParams: { [prop]: val || undefined, skip: undefined },
      queryParamsHandling: 'merge',
    });
  }

  archive(evt: MouseEvent, request: IRequest) {
    this.#requestsService.archive(evt, request).then(() => {
      this.fetch();
    });
  }

  send(request: IRequest) {
    this.#studentsHttpService
      .fetchById$(request.studentId)
      .pipe(
        switchMap((student) =>
          this.#requestsHttpService
            .fetchRequestDocuments$(request.requestId)
            .pipe(map((documents) => ({ student, documents }))),
        ),
      )
      .subscribe(({ documents, student }) => {
        this.#requestsService.send(student, documents);
      });
  }

  setNotified(evt: MouseEvent, request: IRequest) {
    this.#requestsService.setNotified(evt, request).then(() => {
      this.fetch();
    });
  }

  delete(evt: MouseEvent, request: IRequest) {
    this.#requestsService.delete(evt, request).then(() => {
      this.fetch();
    });
  }
}
