import { Base } from './base.model';

export interface Route extends Base {
  path: string;
  parentId?: number | string;
  roles: number[];
}
