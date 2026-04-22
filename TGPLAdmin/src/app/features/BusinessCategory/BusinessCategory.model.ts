import { Base } from '../../core/shared/base.model';
export interface BusinessCategory extends Base {
  name: string;
   logoURL?: File[] | string | null; // Add this
}