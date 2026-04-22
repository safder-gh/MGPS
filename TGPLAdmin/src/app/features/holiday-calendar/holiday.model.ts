import { Base } from '../../core/shared/base.model';

export interface Holiday extends Base {
  onDated: Date;
  description: string;
  isRecurring: boolean;
  isGlobal: boolean;
  branches?: number[];
}
