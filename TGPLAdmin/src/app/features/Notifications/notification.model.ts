import { Base } from '../../core/shared/base.model';

export interface UserNotification extends Base {
  title: string;
  body: string;
}
