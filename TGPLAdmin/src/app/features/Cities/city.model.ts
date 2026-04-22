import { Base } from '../../core/shared/base.model';

// Step 1: Create Province interface (using Base for now, can be extended later)
export interface Province extends Base {}

// Step 2: Create Country interface (using Base for now, can be extended later)
export interface Country extends Base {}

export interface City extends Base {
  // Step 3: Add ProvinceId property with default value of 1
  provinceId: number;
  // Step 4: Add optional Province navigation property
  province?: Province;
  // Step 5: Add nullable CountryId property
  countryId?: number | null;
  // Step 6: Add optional Country navigation property
  country?: Country;
  // Note: Name property already exists in Base interface
}
