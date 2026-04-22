import { Base } from '../../core/shared/base.model';
export interface Role extends Base {
  description: string;
  routes: number[];
  users: number[];
  permissions: number[];
}
