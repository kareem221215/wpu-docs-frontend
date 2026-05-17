import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Button } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { finalize } from 'rxjs';
import { IHttpListResponse } from '../../../shared/interfaces/http-list-response.interface';
import { AuthService } from '../../../shared/services/auth.service';
import { CollegesHttpService } from '../../http-services/colleges.http-service';
import { StudentsHttpService } from '../../http-services/students.http-service';
import { IStudent } from '../../interfaces/student.interface';
import { RequestsService } from '../../services/requests.service';

@Component({
  imports: [Button, FormsModule, IconField, InputIcon, InputText, Select, TableModule],
  selector: 'app-student-list',
  styles: ':host { display: contents; }',
  templateUrl: './student-list.html',
})
export class StudentList {
  readonly #activatedRoute = inject(ActivatedRoute);
  readonly #authService = inject(AuthService);
  readonly #collegesHttpService = inject(CollegesHttpService);
  readonly #requestsService = inject(RequestsService);
  readonly #router = inject(Router);
  readonly #studentsHttpService = inject(StudentsHttpService);

  readonly pageSize = 8;

  readonly loading = signal(true);
  readonly searchTxt = signal('');
  readonly skip = signal(0);
  readonly students = signal<IHttpListResponse<IStudent>>({ data: [], total: 0 });

  readonly colleges = toSignal(this.#collegesHttpService.fetch$(), { initialValue: [] });
  readonly isAdmin = toSignal(this.#authService.isAdmin$);

  collegeId: number | null = null;

  constructor() {
    this.#activatedRoute.queryParams
      .pipe(takeUntilDestroyed())
      .subscribe(({ collegeId, searchTxt, skip }) => {
        this.collegeId = collegeId ? +collegeId : null;

        this.searchTxt.set(searchTxt || '');
        this.skip.set(skip ? +skip : 0);

        this.fetch();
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

    this.#studentsHttpService
      .fetch$({
        collegeIds: this.collegeId ? [this.collegeId] : undefined,
        searchTxt: this.searchTxt() || undefined,
        skip: this.skip(),
        take: this.pageSize,
      })
      .pipe(
        finalize(() => {
          this.loading.set(false);
        }),
      )
      .subscribe((students) => {
        this.students.set(students);
      });
  }

  openRequestFormDialog(student: IStudent) {
    this.#requestsService.openFormDialog(student);
  }

  onSearch(prop: 'searchTxt' | 'collegeId', val: string | number) {
    this.#router.navigate([], {
      queryParams: { [prop]: val || undefined, skip: undefined },
      queryParamsHandling: 'merge',
    });
  }
}
