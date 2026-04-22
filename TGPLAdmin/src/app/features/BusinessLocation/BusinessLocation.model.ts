import { Base } from '../../core/shared/base.model';
import { Business } from '../Business/Business.model';
import { City } from '../Cities/city.model';

export interface BusinessLocation extends Base {
  businessId: number;
  address: string;
  cityId: number;
  latitude: number;
  longitude: number;
  business?: Business;
  images: Base[];
  city?: City;
  remImages?: number[]; // Array of image IDs to remove during edit
  businessLocationName: string;
  integrationCode?: string | null;
  pocName: number | null;
  pocPhone: number | null;
  email: string | null;
  businessName: string | null;
  merchantID: string;
}
