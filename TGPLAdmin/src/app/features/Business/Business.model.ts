import { Base } from '../../core/shared/base.model';
export interface Business extends Base {
  businessCategoryId: number;
  businessCategoryName?: string;
  logoUrl?: File[] | string | null;
  integrationCode?: string;
  pocName?: string;
  pocPhone?: string;
  email?: string;
  address: string;
  cityId: number;
  cityName?: string;
  latitude?: number;
  longitude?: number;
  files?: File[] | null;
  merchantID: string;
}
