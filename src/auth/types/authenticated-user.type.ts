import { Role } from '../../common/enums/role.enum';

export interface AuthenticatedUser {
  sub: string;
  email: string;
  role: Role;
  fullName: string;
}
