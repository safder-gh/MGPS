import { Base } from '../../core/shared/base.model';
import { ChargesType } from './ChargesActivitySlab.chargesType.enum';
export interface ChargesActivitySlab extends Base {
  type: ChargesType;
  chargesActivityId: number;
  minValue: number;
  maxValue?: number | null;
  chargesActivitynamName?: string | null;
  name: string;
  routes: number[];
  users: number[];
}