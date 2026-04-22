import { Base } from '../../core/shared/base.model';
import { EngineType } from './car-enginetype.enum';
import { CarStatus } from './car-status.enum';
export interface Car extends Base {
  make: string;
  description: string;
  VehicleModelId: number | string;
  taxForFiler: number;
  taxForNoneFiler: number;
  price: number;
  year: number;
  mileage: number;
  registerationDate?: Date; // or Date if parsed as JS Date
  carStatus: CarStatus;
  engineType: EngineType;
  isAvailable: boolean;
  manufacturerId: number | string;
  branch?: string;
  branchId: number | string;
  registerationNumber: string;
  remarks: string;
  registerationCityId: number | string;
  images: Base[];
  remimages?: number[];
  deletedDocumentIds?: number[];
  prodCode: string;
  versionCode: string;
  contactNumber?: string;
  documents?: DocType[];
}
export interface DocType {
  id: number;
  docTypeId: number;
  docType: string;
  documentUrl: string;
}
