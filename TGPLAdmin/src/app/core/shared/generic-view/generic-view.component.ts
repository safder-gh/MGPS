import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormField } from '../form-field.model';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-generic-view',
  imports: [CommonModule],
  templateUrl: './generic-view.component.html',
  styleUrl: './generic-view.component.css',
})
export class GenericViewComponent {
  constructor(private router: Router) {}
  @Input() fields: FormField<any>[] = [];
  @Input() model!: any; // the object you want to display
  @Output() cancel = new EventEmitter<void>();

  @Input() caption: string = '';
  @Output() onOtherButton = new EventEmitter<void>();
  onCancel() {
    this.cancel.emit();
  }
  get isArray(): boolean {
    return Array.isArray(this.model);
  }
  getHeader(item: any): string {
    const heading = this.fields.find((f) => f.heading == true);
    if (heading) {
      return item[heading.key];
    }
    return '';
  }
  isUrl(item: any): boolean {
    const url = this.fields.find((f) => f.urlProps as any);
    return url != undefined;
  }
  onHeaderClick(item: any) {
    const urlProps = this.fields.find((f) => (f.urlProps as any).key);
    const key = (urlProps?.urlProps as any).key;
    const url = (urlProps?.urlProps as any).url;
    this.cancel.emit();
    this.router.navigate([url], {
      state: { data: item[key] }, // hidden
    });
  }
}
