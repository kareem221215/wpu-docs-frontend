export interface IStats {
  readonly archivedRequestCount: number;
  readonly notNotifiedRequestCount: number;
  readonly requestCount: number;
  readonly staffCount: number | null;
  readonly studentCount: number;
}
