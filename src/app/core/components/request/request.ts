import { Component, inject, input, OnInit, signal } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { Message } from 'primeng/message';
import { DialogHeader } from '../../../shared/components/dialog-header/dialog-header';
import { RequestsHttpService } from '../../http-services/requests.http-service';
import { StudentsHttpService } from '../../http-services/students.http-service';
import { IRequestDocument } from '../../interfaces/request-document.interface';
import { IRequest } from '../../interfaces/request.interface';
import { IStudent } from '../../interfaces/student.interface';

@Component({
  selector: 'app-request',
  templateUrl: './request.html',
  imports: [DialogHeader, Message],
  styles: ':host { display: contents; }',
})
export class RequestComponent implements OnInit {
  readonly #confirmationService = inject(ConfirmationService);
  readonly #messageService = inject(MessageService);
  readonly #ref = inject(DynamicDialogRef);
  readonly #requestsHttpService = inject(RequestsHttpService);
  readonly #studentsHttpService = inject(StudentsHttpService);

  readonly request = input.required<IRequest>();

  readonly documents = signal<IRequestDocument[]>([]);

  readonly student = signal<IStudent | null>(null);

  ngOnInit(): void {
    const request = this.request();

    this.#requestsHttpService.fetchRequestDocuments$(request.requestId).subscribe((docs) => {
      this.documents.set(docs);
    });

    this.#studentsHttpService.fetchById$(request.studentId).subscribe((student) => {
      this.student.set(student);
    });
  }

  close() {
    this.#ref.close();
  }

  receive(evt: MouseEvent, doc: IRequestDocument) {
    this.#confirmationService.confirm({
      acceptLabel: 'نعم',
      rejectLabel: 'لا',
      message: `هل تم اسلام الوثيقة (${doc.name}) بالفعل؟`,
      icon: 'pi pi-exclamation-circle',
      target: evt.target as EventTarget,
      rejectButtonProps: {
        severity: 'secondary',
      },
      acceptButtonProps: {
        severity: 'danger',
      },
      accept: () => {
        this.#requestsHttpService
          .receiveRequestDocument$(doc.requestId, doc.requestDocumentId)
          .subscribe(() => {
            this.#ref.close(true);

            this.#messageService.add({
              closable: true,
              detail: `تم استلام الوثيقة (${doc.name})`,
              severity: 'success',
              summary: 'نجاح',
            });
          });
      },
    });
  }
}
