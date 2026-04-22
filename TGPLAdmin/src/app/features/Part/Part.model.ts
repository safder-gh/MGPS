import { Base } from '../../core/shared/base.model';
export interface Part extends Base {
  price: number;
  stockQuantity: number;
  sku: string;
  categoryId: number | string;
  category: string;
  brandId: number | string;
  brand: string;
  compatableModels: number[];
  available: boolean;
  images: [];
  remimages?: number[];
}
