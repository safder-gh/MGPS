import { Base } from '../../core/shared/base.model';
export interface PointsSlabDetail extends Base {
  masterId: number;
  minValue: number;
  maxValue?: number | null;
  pointsFactor: number;
  coinsFactor: number;
  spendingValueForPoints: number;
  spendingValueForCoins: number;
  masterName?: string | null;
}