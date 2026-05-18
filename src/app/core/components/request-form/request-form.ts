import { Component, inject, input, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AutoComplete, AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { Button } from 'primeng/button';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Listbox } from 'primeng/listbox';
import { DialogHeader } from '../../../shared/components/dialog-header/dialog-header';
import { DocumentsHttpService } from '../../http-services/documents.http-service';
import { RequestsHttpService } from '../../http-services/requests.http-service';
import { StudentsHttpService } from '../../http-services/students.http-service';
import { IStudent } from '../../interfaces/student.interface';
import { RequestsService } from '../../services/requests.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-request-form',
  templateUrl: './request-form.html',
  imports: [
    AutoComplete,
    Button,
    DialogHeader,
    IconField,
    InputIcon,
    InputText,
    Listbox,
    ReactiveFormsModule,
  ],
  styles: ':host { display: contents; }',
})
export class RequestForm implements OnInit {
  readonly #documentsHttpService = inject(DocumentsHttpService);
  readonly #fb = inject(NonNullableFormBuilder);
  readonly #ref = inject(DynamicDialogRef);
  readonly #requestsHttpService = inject(RequestsHttpService);
  readonly #requestsService = inject(RequestsService);
  readonly #studentsHttpService = inject(StudentsHttpService);
  readonly #toastService = inject(ToastService);

  readonly student = input<IStudent | null>(null);

  readonly documents = toSignal(this.#documentsHttpService.fetch$(), {
    initialValue: [],
  });
  readonly loading = signal(false);
  readonly students = signal<IStudent[]>([]);

  readonly form = this.#fb.group({
    studentId: this.#fb.control(null as unknown as number, Validators.required),
    documentIds: this.#fb.control<number[]>([], [Validators.required, Validators.minLength(1)]),
    documentNames: this.#fb.array<FormControl<string>>([]),
  });

  #student: IStudent | null = null;

  ngOnInit(): void {
    const student = this.student();

    if (student) {
      this.form.controls.studentId.setValue(student.studentId);

      this.#student = student;
    }
  }

  close() {
    this.#ref.close();
  }

  onSearchStudent({ query }: AutoCompleteCompleteEvent) {
    this.#studentsHttpService.fetch$({ searchTxt: query, take: 5 }).subscribe(({ data }) => {
      this.students.set(data);
    });
  }

  onAddCustomRequest() {
    this.form.controls.documentNames.push(this.#fb.control('', Validators.required));

    this.form.controls.documentIds.clearValidators();
    this.form.controls.documentIds.updateValueAndValidity();
  }

  onRemoveCustomRequest(index: number) {
    this.form.controls.documentNames.removeAt(index);

    if (!this.form.controls.documentNames.length) {
      this.form.controls.documentIds.addValidators([Validators.required, Validators.minLength(1)]);
      this.form.controls.documentIds.updateValueAndValidity();
    }
  }

  onSelectStudent(student: IStudent) {
    this.#student = student;
  }

  submit() {
    this.loading.set(true);

    const formValue = this.form.getRawValue();

    this.#requestsHttpService.create$(formValue).subscribe({
      next: () => {
        this.#toastService.success('تم حفظ الطلب بنجاح');

        this.#requestsService.send(this.#student!, formValue.documentIds, formValue.documentNames);

        this.#ref.close(true);
      },
      error: () => {
        this.#toastService.error('حدث خطأ أثناء حفظ الطلب');

        this.loading.set(false);
      },
    });
  }
}
