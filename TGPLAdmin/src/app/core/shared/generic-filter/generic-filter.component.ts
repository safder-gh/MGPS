import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FormField, SelectInfo } from '../form-field.model';
import { Base } from '../base.model';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Enquiry } from '../../../features/Enquiry/Enquiry.model';
import { ModalComponent } from '../modal/modal.component';
declare var $: any;
@Component({
  selector: 'app-generic-filter',
  imports: [CommonModule, ReactiveFormsModule, ModalComponent],
  templateUrl: './generic-filter.component.html',
  styleUrl: './generic-filter.component.css',
})
export class GenericFilterComponent<T extends Base>
  implements OnInit, OnChanges
{
  @Input() title: string = '';
  @Output() searchApplied = new EventEmitter<any>();
  modal: any;
  caption: string = '<i class="bi bi-funnel-fill"></i>';
  filterForm!: FormGroup;
  constructor(private fb: FormBuilder) {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['defaultValues']) {
      if (this.filterForm) {
        Object.keys(this.filterForm.controls).forEach((key) => {
          const field = this.filters.find((f) => f.key === key);
          if (
            field?.type === 'date' ||
            field?.type === 'text' ||
            field?.type === 'number' ||
            field?.type === 'email' ||
            field?.type === 'hidden' ||
            field?.type === 'password' ||
            (field?.type === 'longtext' && field?.defaultValue)
          ) {
            this.filterForm.get(key)?.setValue(field?.defaultValue);
          } else if (
            field?.type === 'select' &&
            this.defaultValues?.find((d) => d.key == key)
          ) {
            this.filterForm
              .get(key)
              ?.setValue(this.defaultValues?.find((d) => d.key == key)?.value);
          }
        });
      }
    }
  }
  ngAfterViewInit() {}
  ngOnInit(): void {
    const group: any = {};
    this.filters.forEach((field) => {
      const validators = [];
      if (field.required) validators.push(Validators.required);
      if (field.type === 'email') validators.push(Validators.email);
      group[field.key] = [
        field.type == 'select'
          ? field.selectInfo
            ? field.selectInfo.selectedOption
            : null
          : field?.type === 'date' ||
            field?.type === 'text' ||
            field?.type === 'number' ||
            field?.type === 'email' ||
            field?.type === 'hidden' ||
            field?.type === 'password' ||
            (field?.type === 'longtext' && field?.defaultValue)
          ? field?.defaultValue
          : '',
        validators, // 👈 now supports multiple validators
      ];
    });

    this.filterForm = this.fb.group(group);
  }
  @Output() submitForm = new EventEmitter<{ key: string; value: string }[]>();
  @Input() defaultValues: { key: string; value: string }[] | undefined =
    undefined;
  @Input()
  private _filters: FormField<T>[] = [];
  @Input()
  set filters(value: FormField<T>[]) {
    this._filters = value;
  }
  get filters() {
    return this._filters;
  }
  emptySelectionText: string = '-- Select --';
  emptySelectionValue: string = '';
  getOptionValue(opt: any, field: SelectInfo<Enquiry>) {
    const valueField = field.valueField ?? 'id';
    return opt[valueField];
  }
  getOptionLabel<O extends Record<string, any>>(
    opt: O,
    field: { displayField?: keyof O | (keyof O)[] }
  ): string {
    const displayField = field.displayField ?? ('name' as keyof O);
    if (Array.isArray(displayField)) {
      // Multiple display fields → combine them
      return displayField
        .map((key) => String(opt[key] ?? ''))
        .filter((v) => v.trim() !== '')
        .join(' ');
    }

    // Single field
    return String(opt[displayField] ?? '');
  }

  onSubmit() {
    let filtered: { key: string; value: string }[] = [];
    Object.keys(this.filterForm.controls).forEach((key) => {
      filtered.push({ key: key, value: this.filterForm.get(key)?.value });
    });
    this.submitForm.emit(filtered);
    this.close();
  }
  open() {
    $('#filterModal').modal('show');
  }

  close() {
    if ($('#filterModal').hasClass('show')) {
      $('#filterModal').modal('hide');
    }
  }
}
