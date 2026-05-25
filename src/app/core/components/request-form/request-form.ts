import { Component, inject, input, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  FormsModule,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AutoComplete, AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { Button } from 'primeng/button';
import { Checkbox } from 'primeng/checkbox';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Ripple } from 'primeng/ripple';
import { map } from 'rxjs';
import { DialogHeader } from '../../../shared/components/dialog-header/dialog-header';
import { DocumentsHttpService } from '../../http-services/documents.http-service';
import { RequestsHttpService } from '../../http-services/requests.http-service';
import { StudentsHttpService } from '../../http-services/students.http-service';
import { IRequestDocumentCreate } from '../../interfaces/request-document-create.interface';
import { IStudent } from '../../interfaces/student.interface';
import { RequestsService } from '../../services/requests.service';
import { ToastService } from '../../services/toast.service';

type IReqDocumentForm = {
  [P in keyof IRequestDocumentCreate]: FormControl<IRequestDocumentCreate[P]>;
};

@Component({
  selector: 'app-request-form',
  templateUrl: './request-form.html',
  imports: [
    AutoComplete,
    Button,
    Checkbox,
    DialogHeader,
    FormsModule,
    IconField,
    InputIcon,
    InputNumber,
    InputText,
    ReactiveFormsModule,
    Ripple,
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

  readonly loading = signal(false);
  readonly students = signal<IStudent[]>([]);

  readonly documents = toSignal(
    this.#documentsHttpService
      .fetch$()
      .pipe(map((docs) => docs.sort((a, b) => (a.name.length > b.name.length ? 1 : -1)))),
    {
      initialValue: [],
    },
  );

  readonly form = this.#fb.group({
    studentId: this.#fb.control(null as unknown as number, Validators.required),
    documentIds: this.#fb.control<number[]>([]),
    documents: this.#fb.array<FormGroup<IReqDocumentForm>>(
      [],
      [Validators.required, Validators.minLength(1)],
    ),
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
    this.form.controls.documents.push(
      this.#buildReqDocumentForm({ count: 1, docType: 'special', documentId: null, name: '' }),
    );
  }

  onDocumentSelectionChange(documentId: number, evt: Event) {
    const documentsArr = this.form.controls.documents;
    const inputEl = evt.target as HTMLInputElement;

    if (inputEl.checked) {
      documentsArr.push(
        this.#buildReqDocumentForm({ count: 1, docType: 'regular', documentId, name: null }),
      );
    } else {
      const index = documentsArr.controls.findIndex(
        (group) => group.controls.documentId.value === documentId,
      );

      documentsArr.removeAt(index);
    }
  }

  onRemoveCustomRequest(index: number) {
    this.form.controls.documents.removeAt(index);
  }

  onSelectStudent(student: IStudent) {
    this.#student = student;
  }

  submit() {
    this.loading.set(true);

    const { documentIds: _, ...formValue } = this.form.getRawValue();

    this.#requestsHttpService.create$(formValue).subscribe({
      next: () => {
        this.#toastService.success('تم حفظ الطلب بنجاح');

        this.#requestsService.send(this.#student!, formValue.documents);

        this.#ref.close(true);
      },
      error: () => {
        this.#toastService.error('حدث خطأ أثناء حفظ الطلب');

        this.loading.set(false);
      },
    });
  }

  getDocumentFormGroupById(documentId: number) {
    const group = this.form.controls.documents.controls.find(
      (group) => group.controls.documentId.value === documentId,
    );

    return group;
  }

  #buildReqDocumentForm({ count, docType, documentId, name }: IRequestDocumentCreate) {
    return this.#fb.group<IReqDocumentForm>({
      count: this.#fb.control(count, [Validators.required, Validators.min(1)]),
      docType: this.#fb.control(docType),
      documentId: this.#fb.control(
        documentId,
        docType === 'regular' ? Validators.required : undefined,
      ),
      name: this.#fb.control('', docType === 'special' ? Validators.required : undefined),
    });
  }
}
