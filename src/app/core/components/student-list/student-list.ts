import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { Paginator, PaginatorState } from 'primeng/paginator';
import { finalize } from 'rxjs';
import { IHttpListResponse } from '../../../shared/interfaces/http-list-response.interface';
import { StudentsHttpService } from '../../http-services/students.http-service';
import { IStudent } from '../../interfaces/student.interface';

@Component({
  selector: 'app-student-list',
  templateUrl: './student-list.html',
  imports: [Button, Card, Paginator],
})
export class StudentList implements OnInit {
  readonly #studentsHttpService = inject(StudentsHttpService);

  readonly pageSize = 8;

  readonly currentPage = signal(0);
  readonly loading = signal(true);
  readonly students = signal<IHttpListResponse<IStudent>>({ data: [], total: 0 });

  @ViewChild('paginatorEl') paginatorEl!: Paginator;

  ngOnInit(): void {
    this.fetch();
  }

  fetch() {
    this.loading.set(true);

    this.#studentsHttpService
      .fetch$({ skip: this.currentPage() * this.pageSize, take: this.pageSize })
      .pipe(
        finalize(() => {
          this.loading.set(false);
        }),
      )
      .subscribe((students) => {
        this.students.set(students);
      });
  }

  onPageChange({ page }: PaginatorState) {
    this.currentPage.set(page ?? 0);

    this.fetch();
  }
}
