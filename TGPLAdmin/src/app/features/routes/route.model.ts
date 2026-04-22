import { Base } from '../../core/shared/base.model';

export interface Route extends Base {
  path: string;
  parentId?: number;
  roles: number[];
  icon: string;
  badges: string;
  orderIndex: number;
}
