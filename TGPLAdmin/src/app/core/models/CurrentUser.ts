import { Role } from '../../features/roles/role.model';
import { User } from '../../features/users/user.model';
import { Base } from '../shared/base.model';

export interface CurrentUser extends Base {
  userName: string;
  displayName: string;
  token: string;
  refreshToken: string;
  user: User;
}
