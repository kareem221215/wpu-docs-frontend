import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Badge } from 'primeng/badge';
import { Button } from 'primeng/button';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { Message } from 'primeng/message';
import { DialogHeader } from '../../../shared/components/dialog-header/dialog-header';
import { RequestsHttpService } from '../../http-services/requests.http-service';
import { IRequestDocument } from '../../interfaces/request-document.interface';
import { IRequest } from '../../interfaces/request.interface';

@Component({
  selector: 'app-request',
  templateUrl: './request.html',
  imports: [DialogHeader, Message, Button, Badge],
})
export class RequestComponent implements OnInit {
  readonly #ref = inject(DynamicDialogRef);
  readonly #requestsHttpService = inject(RequestsHttpService);

  readonly request = input.required<IRequest>();

  readonly documents = signal<IRequestDocument[]>([]);

  readonly events = computed(() => this.documents().map((doc) => ({ status: doc.name })));

  ngOnInit(): void {
    this.#requestsHttpService.fetchRequestDocuments$(this.request().requestId).subscribe((docs) => {
      this.documents.set(docs);
    });
  }

  close() {
    this.#ref.close();
  }
}
