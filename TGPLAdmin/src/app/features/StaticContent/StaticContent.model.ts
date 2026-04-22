import { Base } from '../../core/shared/base.model';
import { StaticContentTyp } from './static-content-types.enum';
export interface StaticContent extends Base {
  page: string;
  type: StaticContentTyp;
  title: string;
  source: string;
  startDate: string;
  endDate: string;
}
