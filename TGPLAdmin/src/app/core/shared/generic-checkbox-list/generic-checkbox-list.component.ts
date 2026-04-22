import { NgFor } from '@angular/common';
import {
  Component,
  ElementRef,
  Input,
  OnChanges,
  QueryList,
  SimpleChanges,
  ViewChildren,
} from '@angular/core';

@Component({
  selector: 'app-generic-checkbox-list',
  imports: [NgFor],
  templateUrl: './generic-checkbox-list.component.html',
  styleUrl: './generic-checkbox-list.component.css',
})
export class GenericSelectionListComponent<T> implements OnChanges {
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedValues']) {
      if (!this.selectedValues || this.selectedValues.length == 0) {
        this.checkboxes &&
          this.checkboxes.forEach((cb) => {
            cb.nativeElement.checked = false;
          });
      }
    }
  }
  @Input() items: T[] = [];
  @Input() displayProp: keyof T = 'name' as keyof T;
  @Input() valueProp: keyof T = 'id' as keyof T;
  @Input() Title: string = '';
  @ViewChildren('checkboxRef') checkboxes!: QueryList<
    ElementRef<HTMLInputElement>
  >;
  /**
   * mode = 'checkbox' | 'radio'
   * determines which control type to render
   */
  @Input() mode: 'checkbox' | 'radio' = 'checkbox';

  /**
   * for checkbox mode: multiple values
   * for radio mode: single value
   */
  @Input() selectedValues: number[] = [];
  @Input() selectedValue?: number;

  isChecked(item: T): boolean {
    const value: number = Number(item[this.valueProp]);
    return this.selectedValues.includes(value) || this.selectedValue === value;
  }
  getSelectedIds(): number[] {
    const ids: number[] = [];
    this.checkboxes.forEach((cb) => {
      if (cb.nativeElement.checked) {
        const val = Number(cb.nativeElement.value);
        if (!isNaN(val)) ids.push(val);
      }
    });
    return ids;
  }
}
