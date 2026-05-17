import { inject, Injectable } from '@angular/core';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { AuthService } from '../../shared/services/auth.service';
import { RequestForm } from '../components/request-form/request-form';
import { DocumentsHttpService } from '../http-services/documents.http-service';
import { RequestsHttpService } from '../http-services/requests.http-service';
import { IDocument } from '../interfaces/document.interface';
import { IRequest } from '../interfaces/request.interface';
import { IStudent } from '../interfaces/student.interface';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class RequestsService {
  readonly #authService = inject(AuthService);
  readonly #confirmationService = inject(ConfirmationService);
  readonly #dialogService = inject(DialogService);
  readonly #documentsHttpService = inject(DocumentsHttpService);
  readonly #requestsHttpService = inject(RequestsHttpService);
  readonly #toastService = inject(ToastService);

  archive(evt: MouseEvent, request: IRequest) {
    return new Promise<void>((resolve, reject) =>
      this.#confirmationService.confirm({
        acceptLabel: 'نعم',
        rejectLabel: 'لا',
        message: `هل أنت متأكد من أرشفة الطلب؟`,
        icon: 'pi pi-exclamation-circle',
        target: evt.target as EventTarget,
        rejectButtonProps: {
          severity: 'secondary',
        },
        acceptButtonProps: {
          severity: 'danger',
        },
        accept: () => {
          this.#requestsHttpService.archive$(request.requestId).subscribe(() => {
            this.#toastService.success(`تمت أرشفة الطلب بنجاح`);

            resolve();
          });
        },
        reject: () => {
          reject();
        },
      }),
    );
  }

  openFormDialog(student: IStudent) {
    this.#dialogService.open(RequestForm, {
      closeOnEscape: true,
      dismissableMask: true,
      draggable: false,
      resizable: false,
      showHeader: false,
      width: '48rem',
      closable: false,
      inputValues: { student },
    });
  }

  send(student: IStudent, documentIds: number[], documentNames: string[]) {
    this.#documentsHttpService.fetch$().subscribe((documents) => {
      const documentNamesStr = this.#getDocumentNamesStr(documents, documentIds, documentNames);
      const date = new Date().toLocaleDateString();
      const senderName = this.#authService.accessTokenPayload!.name;
      const text = `الطلاب الاعزاء، نذكركم بوجوب استكمال الوثائق التالية في مدة لاتتجاوز الاسبوع.
الطالب(ة) ${student.name}.
الوثائق المطلوبة:
${documentNamesStr}
التاريخ: ${date}
صادر عن (${senderName}) - مديرية شؤون الطلاب المركزية - الجامعة الوطنية الخاصة - شكرا لتعاونكم`;

      if (student.phone) {
        window.open(`https://wa.me/963939365078?text=${encodeURIComponent(text)}`, '_blank');
      }
    });
  }

  #getDocumentNamesStr(documents: IDocument[], documentIds: number[], documentNames: string[]) {
    return documentIds
      .map((docId) => documents.find((doc) => doc.documentId === docId)!.name)
      .concat(documentNames)
      .map((name, index) => `${index + 1}. ${name}`)
      .join('\n');
  }
}
