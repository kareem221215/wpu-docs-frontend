export interface IRequest {
  readonly archived: boolean;
  readonly archivedAt: Date | null;
  readonly archivedBy: number | null;
  readonly archivedByName: string | null;
  readonly collegeId: number;
  readonly collegeName: string;
  readonly createdAt: Date;
  readonly createdBy: number;
  readonly createdByName: string;
  readonly documentCount: number;
  readonly notified: boolean;
  readonly notifiedAt: Date | null;
  readonly notifiedBy: number | null;
  readonly notifiedByName: string;
  readonly receivedDocumentCount: number;
  readonly requestId: number;
  readonly studentId: number;
  readonly studentName: string;
}
