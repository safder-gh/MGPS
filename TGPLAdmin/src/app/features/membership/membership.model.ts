import { Base } from '../../core/shared/base.model';
export interface membership extends Base {
  minValue: number;
  maxValue: number | undefined;
  amountFactor: number;
}
