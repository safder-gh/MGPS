import { Base } from '../../core/shared/base.model';

export enum EmailType {
  COMPLAINTS = 0,
  INQUIRIES = 1,
  SERVICES = 2,
  FEEDBACK = 9,
}

export interface EmailMatrix extends Base {
  to: string;
  cc?: string;
  bcc?: string;
  emailType: EmailType;
  categoryId?: number;
}
