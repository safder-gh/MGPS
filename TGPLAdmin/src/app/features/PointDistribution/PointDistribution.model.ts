import { Base } from '../../core/shared/base.model';
import { CalculationType } from './PointDistribution-CalculationType-enum';
export interface PointDistribution extends Base {
  businessCategoryId?: number | null;
  businessId?: number | null;
  businessLocationId?: number | null;
  calculationType: CalculationType;
  deductionFromTotal: boolean;
 // cardHolder: number;
  cardOwner: number;
  businessName: string | null;
  businessCategoryName: string | null;
  businessLocationName: string | null;
}