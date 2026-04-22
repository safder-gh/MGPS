import { Base } from '../../core/shared/base.model';
import { GenericActions } from '../../core/shared/generic-action.model';
export interface ServiceAppointmentRequest extends Base {
  branch: string;
  notes: string;
  onDated: string;
  requestedOn: string;
  startTime: string;
  endTime: string;
  statusId?: number;
  status: string;
  documentNumber?: string;
  services?: Base[];
  numberPlate: string;
  actions?: GenericActions<ServiceAppointmentRequest>[];
}
