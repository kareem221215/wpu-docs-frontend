export interface IRequest {
  readonly collegeId: number;
  readonly createdAt: Date;
  readonly documentCount: number;
  readonly notified: boolean;
  readonly requestId: number;
  readonly studentId: number;
  readonly studentName: string;
}
