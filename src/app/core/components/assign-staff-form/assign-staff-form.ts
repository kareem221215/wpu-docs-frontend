import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { AutoComplete, AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { Button } from 'primeng/button';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { finalize } from 'rxjs';
import { DialogHeader } from '../../../shared/components/dialog-header/dialog-header';
import { CollegesHttpService } from '../../http-services/colleges.http-service';
import { StaffCollegeHttpService } from '../../http-services/staff-college.http-service';
import { StaffHttpService } from '../../http-services/staff.http-service';
import { ICollege } from '../../interfaces/college.interface';
import { IStaff } from '../../interfaces/staff.interface';

@Component({
  selector: 'app-assign-staff-form',
  templateUrl: './assign-staff-form.html',
  imports: [DialogHeader, ReactiveFormsModule, Button, IconField, InputIcon, AutoComplete],
})
export class AssignStaffForm implements OnInit {
  readonly #collegesHttpService = inject(CollegesHttpService);
  readonly #fb = inject(NonNullableFormBuilder);
  readonly #messageService = inject(MessageService);
  readonly #ref = inject(DynamicDialogRef);
  readonly #staffCollegeHttpService = inject(StaffCollegeHttpService);
  readonly #staffHttpService = inject(StaffHttpService);

  #colleges: ICollege[] = [];

  readonly colleges = signal<ICollege[]>([]);
  readonly staff = signal<IStaff[]>([]);
  readonly loading = signal(false);

  readonly form = this.#fb.group({
    collegeId: this.#fb.control(null as unknown as number, Validators.required),
    staffId: this.#fb.control(null as unknown as number, Validators.required),
  });

  ngOnInit() {
    this.#collegesHttpService.fetch$().subscribe((colleges) => {
      this.#colleges = colleges;
    });
  }

  close() {
    this.#ref.close();
  }

  onSearchCollege({ query }: AutoCompleteCompleteEvent) {
    this.colleges.set(
      query
        ? this.#colleges.filter(({ alias, name }) => alias.includes(query) || name.includes(query))
        : [...this.#colleges],
    );
  }

  onSearchStaff({ query }: AutoCompleteCompleteEvent) {
    this.#staffHttpService.fetch$({ searchTxt: query, take: 5 }).subscribe(({ data }) => {
      this.staff.set(data);
    });
  }

  submit() {
    this.loading.set(true);

    this.#staffCollegeHttpService
      .create$(this.form.getRawValue())
      .pipe(
        finalize(() => {
          this.loading.set(false);
        }),
      )
      .subscribe({
        next: () => {
          this.#messageService.add({
            closable: true,
            detail: 'تم تعيين المشرف بنجاح',
            severity: 'success',
            summary: 'نجاح',
          });

          this.close();
        },
        error: () => {
          this.#messageService.add({
            closable: true,
            detail: 'حدث خطأ أثناء تعيين المشرف',
            severity: 'error',
            summary: 'خطأ',
          });
        },
      });
  }
}
