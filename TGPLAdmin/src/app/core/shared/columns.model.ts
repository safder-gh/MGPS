import { GenericActions } from './generic-action.model';

// column.model.ts
export interface ColumnDef<T> {
  field: keyof T; // the property of T
  caption: string; // display name
  enableSearch?: boolean;
  actions?: GenericActions<T>[];
  fieldType?: 'label' | 'popover' | 'icon' | 'html' | 'image' | 'rating';
  popover?: PopoverDef;
  footer?: boolean;
}
export interface PopoverDef {
  caption: string;
  entity: any;
  headerField: string;
  fields: string[];
}
