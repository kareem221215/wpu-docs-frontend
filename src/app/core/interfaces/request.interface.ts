export interface IRequest {
  readonly archived: boolean;
  readonly collegeId: number;
  readonly collegeName: string;
  readonly createdAt: Date;
  readonly documentCount: number;
  readonly notified: boolean;
  readonly receivedDocumentCount: number;
  readonly requestId: number;
  readonly studentId: number;
  readonly studentName: string;
}
