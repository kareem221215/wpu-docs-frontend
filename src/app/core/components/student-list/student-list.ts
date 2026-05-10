import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { Paginator, PaginatorState } from 'primeng/paginator';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { finalize } from 'rxjs';
import { IHttpListResponse } from '../../../shared/interfaces/http-list-response.interface';
import { StudentsHttpService } from '../../http-services/students.http-service';
import { IStudent } from '../../interfaces/student.interface';

@Component({
  selector: 'app-student-list',
  templateUrl: './student-list.html',
  imports: [Button, Card, Paginator, TableModule],
})
export class StudentList {
  readonly #studentsHttpService = inject(StudentsHttpService);

  readonly pageSize = 8;

  readonly loading = signal(true);
  readonly students = signal<IHttpListResponse<IStudent>>({ data: [], total: 0 });

  @ViewChild('paginatorEl') paginatorEl!: Paginator;

  // ngOnInit(): void {
  //   this.fetch();
  // }

  // onPageChange({ page }: PaginatorState) {
  //   this.currentPage.set(page ?? 0);

  //   this.loading();
  // }

  onLazyLoad({ first }: TableLazyLoadEvent) {
    this.loading.set(true);

    this.#studentsHttpService
      .fetch$({ skip: first, take: this.pageSize })
      .pipe(
        finalize(() => {
          this.loading.set(false);
        }),
      )
      .subscribe((students) => {
        this.students.set(students);
      });
  }
}
