import { Base } from '../../core/shared/base.model';
export interface FAQs extends Base {
  question: string;
  answer: string;
  orderIndex: number;
}
