export interface IRequestDocument {
  readonly requestDocumentId: number;
  readonly requestId: number;
  readonly name: string;
  readonly documentId: number;
  readonly received: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
