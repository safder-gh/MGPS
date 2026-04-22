import { Base } from '../../core/shared/base.model';
export interface PointsSlabMaster extends Base {
  membershipId: number;
  activityId: number;
  membershipName: string;
  activityName: string;
  businessCategoryId: number | null;
  businessId: number | null;
  businessLocationId: number | null;
  effectiveFrom: Date | null;
  effectiveTo: Date | null;
  businessName: string | null;
  businessCategoryName: string | null;
  businessLocationName: string | null;
  active: boolean;
}
