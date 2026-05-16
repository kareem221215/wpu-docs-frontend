import { Component, inject, input, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MessageService } from 'primeng/api';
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
import { AuthService } from '../../../shared/services/auth.service';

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
  readonly #authService = inject(AuthService);
  readonly #documentsHttpService = inject(DocumentsHttpService);
  readonly #fb = inject(NonNullableFormBuilder);
  readonly #messageService = inject(MessageService);
  readonly #ref = inject(DynamicDialogRef);
  readonly #requestsHttpService = inject(RequestsHttpService);
  readonly #studentsHttpService = inject(StudentsHttpService);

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

  #phone: string | null = null;

  ngOnInit(): void {
    const student = this.student();

    if (student) {
      this.form.controls.studentId.setValue(student.userId);

      this.#phone = student.phone;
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
    this.#phone = student.phone;
  }

  submit() {
    this.loading.set(true);

    const formValue = this.form.getRawValue();

    this.#requestsHttpService.create$(formValue).subscribe({
      next: () => {
        this.#messageService.add({
          closable: true,
          detail: 'تم ارسال الطلب بنجاح',
          severity: 'success',
          summary: 'نجاح',
        });

        this.#ref.close(true);

        // const text = `asdf`;
        const text = `الطلاب الاعزاء, نذكركم بوجوب استكمال الاوراق التالية في مدة لاتتجاوز الاسبوع.
الطالب(ة) ${this.student()!.name}.
الاوراق الناقصة المطلوبة:
${this.#getDocumentNames()}
التاريخ: ${new Date().toLocaleDateString()}
صادر عن (${this.#authService.accessTokenPayload!.name}) - مديرية شؤون الطلاب المركزية - الجامعة الوطنية الخاصة - شكرا لتعاونكم`;

        if (this.#phone) {
          window.open(`https://wa.me/963939365078?text=${encodeURIComponent(text)}`, '_blank');
        }
      },
      error: () => {
        this.loading.set(false);

        this.#messageService.add({
          closable: true,
          detail: 'حدث خطأ أثناء تعيين المشرف',
          severity: 'error',
          summary: 'خطأ',
        });
      },
    });
  }

  #getDocumentNames() {
    return this.form.controls.documentIds.value
      .map((docId) => this.documents().find((doc) => doc.documentId === docId)!.name)
      .concat(this.form.controls.documentNames.value)
      .map((name, index) => `${index + 1}. ${name}`)
      .join('\n');
  }
}
