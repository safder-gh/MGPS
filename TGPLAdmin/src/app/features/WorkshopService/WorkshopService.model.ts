import { Base } from '../../core/shared/base.model';
export interface WorkshopService extends Base {
  description: string;
  category: string;
  categoryId: number | string;
  branches?: number[];
}
