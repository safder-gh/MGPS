import { Base } from '../../core/shared/base.model';
export interface PartBrand extends Base {
  description: string;
  parts?: Base[];
}
