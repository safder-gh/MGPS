import { Base } from '../../core/shared/base.model';
export interface Promotion extends Base {
  description: string;
  startDate: Date;
  endDate: Date;
  images?: Base[];
  remimages?: number[];
}
