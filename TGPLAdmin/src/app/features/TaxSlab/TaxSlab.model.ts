import { Base } from '../../core/shared/base.model';
import { calculationType } from './TaxSlab-calculationType.enum';
export interface TaxSlab extends Base {
 activityId: number;
   minValue: number;
   maxValue?: number | null;
   type: calculationType;
   amount: number;
     activityName: string;
   routes: number[];
   users: number[];
}