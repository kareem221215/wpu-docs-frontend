import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Button } from 'primeng/button';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { Message } from 'primeng/message';
import { DialogHeader } from '../../../shared/components/dialog-header/dialog-header';
import { RequestsHttpService } from '../../http-services/requests.http-service';
import { StudentsHttpService } from '../../http-services/students.http-service';
import { IRequestDocument } from '../../interfaces/request-document.interface';
import { IRequest } from '../../interfaces/request.interface';
import { IStudent } from '../../interfaces/student.interface';
import { RequestsService } from '../../services/requests.service';

@Component({
  selector: 'app-request',
  templateUrl: './request.html',
  imports: [DialogHeader, Message, Button],
  styles: ':host { display: contents; }',
})
export class RequestComponent implements OnInit {
  readonly #ref = inject(DynamicDialogRef);
  readonly #requestsHttpService = inject(RequestsHttpService);
  readonly #requestsService = inject(RequestsService);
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

  send() {
    this.#requestsService.send(
      this.student()!,
      [],
      this.documents().map(({ name }) => name),
    );
  }

  setNotified(evt: MouseEvent) {
    this.#requestsService.setNotified(evt, this.request()).then(() => {
      this.#ref.close(true);
    });
  }

  archive(evt: MouseEvent) {
    this.#requestsService.archive(evt, this.request()).then(() => {
      this.#ref.close(true);
    });
  }
}
