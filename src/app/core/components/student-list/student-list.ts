import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Button, ButtonDirective, ButtonIcon, ButtonLabel } from 'primeng/button';
import { DialogService } from 'primeng/dynamicdialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { finalize } from 'rxjs';
import { RequireRolesDirective } from '../../../shared/directives/require-roles/require-roles.directive';
import { UserRoleEnum } from '../../../shared/enums/user-role.enum';
import { IHttpListResponse } from '../../../shared/interfaces/http-list-response.interface';
import { CollegesHttpService } from '../../http-services/colleges.http-service';
import { StudentsHttpService } from '../../http-services/students.http-service';
import { IStudent } from '../../interfaces/student.interface';
import { RequestForm } from '../request-form/request-form';

@Component({
  selector: 'app-student-list',
  templateUrl: './student-list.html',
  imports: [
    Button,
    ButtonDirective,
    ButtonIcon,
    ButtonLabel,
    IconField,
    InputIcon,
    InputText,
    RequireRolesDirective,
    RouterLink,
    Select,
    TableModule,
  ],
})
export class StudentList {
  readonly #collegesHttpService = inject(CollegesHttpService);
  readonly #dialogService = inject(DialogService);
  readonly #studentsHttpService = inject(StudentsHttpService);

  readonly pageSize = 8;
  readonly adminRoles = [UserRoleEnum.ADMIN, UserRoleEnum.DOCS_ADMIN];

  readonly loading = signal(true);
  readonly students = signal<IHttpListResponse<IStudent>>({ data: [], total: 0 });
  readonly colleges = toSignal(this.#collegesHttpService.fetch$(), { initialValue: [] });

  readonly #search = {
    collegeIds: undefined as number[] | undefined,
    searchTxt: undefined as string | undefined,
    skip: 0,
    take: this.pageSize,
  };

  onLazyLoad({ first }: TableLazyLoadEvent) {
    this.#search.skip = first || 0;

    this.fetch();
  }

  fetch() {
    this.loading.set(true);

    this.#studentsHttpService
      .fetch$(this.#search)
      .pipe(
        finalize(() => {
          this.loading.set(false);
        }),
      )
      .subscribe((students) => {
        this.students.set(students);
      });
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

    // ref.onClose.subscribe((payload: boolean) => {
    //   if (payload) {
    //     this.fetch();
    //   }
    // });
  }

  onSearch(searchTxt: string) {
    this.#search.searchTxt = searchTxt || undefined;
    this.#search.skip = 0;

    this.fetch();
  }

  onCollegeChange(collegeId: number | null) {
    this.#search.collegeIds = collegeId ? [collegeId] : undefined;
    this.#search.skip = 0;

    this.fetch();
  }
}
