import { Base } from '../../core/shared/base.model';
import { EnquiryType } from './enquiry-type.enum';
export interface Enquiry extends Base {
  query: string;
  reply?: string;
  enquiryType?: string;
  enquiryTypeId?: EnquiryType;
  statusId: number;
  status: string;
  documentNumber?: string;
  routes: number[];
  users: number[];
  entityId?: number;
}
