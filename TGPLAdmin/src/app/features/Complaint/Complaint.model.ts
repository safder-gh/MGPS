import { Base } from '../../core/shared/base.model';
export interface Complaint extends Base {
  description: string;
  ticket: string;
  statusId: number;
  status: string;
  branch: string;
  branchId: number;
  category: string;
  categoryId: number;
  vehicle: string;
  vehicleId: number;
  complaintOn: Date;
  users: number[];
  routes: number[];
}
