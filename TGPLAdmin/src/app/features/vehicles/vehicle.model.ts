import { Base } from '../../core/shared/base.model';

export interface Vehicle extends Base {
  numberPlate: string;
  cusCode: string;
  cardNumber: string;
  engineNo: string;
  chasisNo: string;
  totalPoints: number;
  cradHolderName: string;
}
