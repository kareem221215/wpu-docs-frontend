export interface IRequestDocumentCreate {
  readonly count: number;
  readonly docType: 'regular' | 'special';
  readonly documentId: number | null;
  readonly name: string | null;
}
