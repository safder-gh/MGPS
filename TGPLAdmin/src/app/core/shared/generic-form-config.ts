import { ColumnDef } from './columns.model';
import { FormField } from './form-field.model';

export class GenericFormConfig<T> {
  handleSave!: (model: T) => void;
  handleCancel!: () => void;
  fields!: FormField<T>[];
}
