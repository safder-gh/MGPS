import { Base } from '../../core/shared/base.model';

export interface categoryEmails extends Base {
  to: string;
  cc: string;
  bcc: string;
}
