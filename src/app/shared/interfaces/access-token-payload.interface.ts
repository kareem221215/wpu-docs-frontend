import { UserTypeEnum } from '../enums/user-type.enum';

export interface IAccessTokenPayload {
  readonly name: string;
  readonly roles: string[];
  readonly sub: number;
  readonly type: UserTypeEnum;
  readonly username: string;
}
