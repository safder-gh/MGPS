import { Base } from '../../core/shared/base.model';
export interface ChargesActivity extends Base {
  chargeId: number;
  activityId: number;
  activityName?: string;
  chargeName?:string;
}