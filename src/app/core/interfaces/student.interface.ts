import { UserStatusEnum } from '../../shared/enums/user-status.enum';

export interface IStudent {
  readonly collegeAlias: string;
  readonly collegeId: number;
  readonly collegeName: string;
  readonly name: string;
  readonly phone: string | null;
  readonly status: UserStatusEnum;
  readonly studentId: number;
  readonly uid: string;
}
