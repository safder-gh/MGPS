import { Base } from '../../core/shared/base.model';

export interface User extends Base {
  userFriendlyName: string;
  hasGlobalAccess: boolean;
  needToPasswordChange: boolean;
  email: string;
  address: string;
  cityId: number;
  city: string;
  referralCode: string;
  membership: string;
  points: number;
  coins: number;
  roles: number[];
  branches: number[];
  routes: number[];
  id: number;
  name: string;
  addedOn: string;
}
