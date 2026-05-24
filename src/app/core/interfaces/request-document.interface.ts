export interface IRequestDocument {
  readonly count: number;
  readonly createdAt: Date;
  readonly docType: 'regular' | 'special';
  readonly documentId: number | null;
  readonly name: string;
  readonly received: boolean;
  readonly requestDocumentId: number;
  readonly requestId: number;
  readonly updatedAt: Date;
}
