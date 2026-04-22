import { ColumnDef } from './columns.model';

export class GenericListConfig<T> {
  typeName!: string;
  title!: string;
  columns!: ColumnDef<T>[];
  data!: T[];
  selectedData!: T;
  onEdit!: (id: number) => void;
  onDelete!: (id: number) => void;
  onAddNew!: () => void;
  onCancel!: () => void;
  loadData!: () => void;
  saveData!: (data: T) => void;
}
