import { Component, inject, signal, ViewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AutoComplete, AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { Button } from 'primeng/button';
import { DialogService } from 'primeng/dynamicdialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { Paginator, PaginatorState } from 'primeng/paginator';
import { Select } from 'primeng/select';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { finalize } from 'rxjs';
import { RequireRolesDirective } from '../../../shared/directives/require-roles/require-roles.directive';
import { UserRoleEnum } from '../../../shared/enums/user-role.enum';
import { IHttpListResponse } from '../../../shared/interfaces/http-list-response.interface';
import { CollegesHttpService } from '../../http-services/colleges.http-service';
import { RequestsHttpService } from '../../http-services/requests.http-service';
import { StudentsHttpService } from '../../http-services/students.http-service';
import { IRequest } from '../../interfaces/request.interface';
import { IStudent } from '../../interfaces/student.interface';
import { RequestForm } from '../request-form/request-form';
import { RequestComponent } from '../request/request';

@Component({
  selector: 'app-request-list',
  templateUrl: './request-list.html',
  imports: [Button, TableModule, Select, RequireRolesDirective, IconField, InputIcon, AutoComplete],
})
export class RequestList {
  readonly #collegesHttpService = inject(CollegesHttpService);
  readonly #dialogService = inject(DialogService);
  readonly #requestsHttpService = inject(RequestsHttpService);
  readonly #studentsHttpService = inject(StudentsHttpService);

  readonly adminRoles = [UserRoleEnum.ADMIN, UserRoleEnum.DOCS_ADMIN];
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

  onSelectStudent(student: IStudent) {
    this.#search.studentIds = student ? [student.userId] : undefined;
    this.#search.skip = 0;

    this.fetch();
  }

  onClearStudent() {
    this.#search.studentIds = undefined;
    this.#search.skip = 0;

    this.fetch();
  }
}
