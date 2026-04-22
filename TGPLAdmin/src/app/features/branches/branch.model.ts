import { Base } from '../../core/shared/base.model';
import { TimeRange } from '../../core/shared/working-hours/working-hours.component';

export interface Branch extends Base {
  address: string;
  cityId: number | string;
  users: number[];
  services: number[];
  dayRanges: { [day: number]: TimeRange[] };
  contactNumber?: string;
  salesNumber?: string;
  serviceNumber?: string;
  salesEmails?: string;
  serviceEmails?: string;
}
