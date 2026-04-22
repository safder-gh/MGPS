import { Base } from '../../core/shared/base.model';
export interface loyaltygroup extends Base {
  groupName: string;
  groupValue: number;
  effectiveDate: Date;
}
