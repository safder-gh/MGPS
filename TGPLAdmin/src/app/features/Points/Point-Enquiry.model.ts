import { Base } from '../../core/shared/base.model';

export interface PointEnquiry extends Base {
  vehicleNumber: string;
  invoiceNumber: string;
  totalAmount: number;
  totalPoints: number;
}
