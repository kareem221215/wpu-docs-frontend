import { inject, Injectable } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { AuthService } from '../../shared/services/auth.service';
import { RequestForm } from '../components/request-form/request-form';
import { DocumentsHttpService } from '../http-services/documents.http-service';
import { RequestsHttpService } from '../http-services/requests.http-service';
import { IDocument } from '../interfaces/document.interface';
import { IRequestDocumentCreate } from '../interfaces/request-document-create.interface';
import { IRequest } from '../interfaces/request.interface';
import { IStudent } from '../interfaces/student.interface';
import { ConfirmService } from './confirm.service';
import { ToastService } from './toast.service';

const HEADER_TEXT = 'الطلاب الاعزاء، نذكركم بوجوب استكمال الوثائق التالية في مدة لاتتجاوز الاسبوع.';
const FOOTER_TEXT = `مديرية شؤون الطلاب المركزية - الجامعة الوطنية الخاصة
شكراَ لتعاونكم`;

@Injectable({ providedIn: 'root' })
export class RequestsService {
  readonly #authService = inject(AuthService);
  readonly #confirmService = inject(ConfirmService);
  readonly #dialogService = inject(DialogService);
  readonly #documentsHttpService = inject(DocumentsHttpService);
  readonly #requestsHttpService = inject(RequestsHttpService);
  readonly #toastService = inject(ToastService);

  async archive(evt: MouseEvent, request: IRequest) {
    return this.#confirmService
      .confirm(evt, `هل أنت متأكد من أرشفة الطلب #${request.requestId}؟`)
      .then(
        () =>
          new Promise<void>((resolve) => {
            this.#requestsHttpService.archive$(request.requestId).subscribe(() => {
              this.#toastService.success(`تمت أرشفة الطلب #${request.requestId} بنجاح`);

              resolve();
            });
          }),
      );
  }

  openFormDialog(student: IStudent) {
    this.#dialogService.open(RequestForm, {
      closable: false,
      closeOnEscape: true,
      dismissableMask: true,
      draggable: false,
      inputValues: { student },
      resizable: false,
      showHeader: false,
      width: '58rem',
    });
  }

  setNotified(evt: MouseEvent, request: IRequest) {
    return new Promise<void>((resolve) => {
      this.#confirmService
        .confirm(evt, `هل تم بالفعل ارسال الطلب #${request.requestId} عبر تطبيق Whatsapp؟`)
        .then(() => {
          this.#requestsHttpService.notify$(request.requestId).subscribe(() => {
            this.#toastService.success(`تم حفظ الطلب #${request.requestId} كمرسل!`);

            resolve();
          });
        });
    });
  }

  delete(evt: MouseEvent, request: IRequest) {
    return new Promise<void>((resolve) => {
      this.#confirmService
        .confirm(evt, `هل تريد بالفعل حذف الطلب #${request.requestId} نهائياً؟`)
        .then(() => {
          this.#requestsHttpService.delete$(request.requestId).subscribe(() => {
            this.#toastService.success(`تم حذف الطلب #${request.requestId} بنجاح!`);

            resolve();
          });
        });
    });
  }

  send(student: IStudent, reqDocs: IRequestDocumentCreate[]) {
    this.#documentsHttpService.fetch$().subscribe((documents) => {
      const documentNamesStr = this.#getDocumentNamesStr(documents, reqDocs);
      const date = new Date().toLocaleDateString();
      const senderName = this.#authService.accessTokenPayload!.name;
      const text = `${HEADER_TEXT}
الطالب(ة) ${student.name}.
الوثائق المطلوبة:
${documentNamesStr}
التاريخ: ${date}
صادر عن: ${senderName}
${FOOTER_TEXT}`;

      if (student.phone) {
        window.open(`https://wa.me/${student.phone}?text=${encodeURIComponent(text)}`, '_blank');
      }
    });
  }

  #getDocumentNamesStr(documents: IDocument[], reqDocs: IRequestDocumentCreate[]) {
    return reqDocs
      .reduce((acc: string[], { count, docType, documentId, name }, index) => {
        const nameStr =
          docType === 'regular'
            ? `${documents.find((doc) => doc.documentId === documentId)!.name} - عدد (${count})`
            : name!;

        acc.push(`${index + 1} - ${nameStr}`);

        return acc;
      }, [])
      .join('\n');
  }
}
