import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ColumnDef } from '../columns.model';
import { CommonModule } from '@angular/common';
import { ArrayToPropertyPipe } from '../arrayToProperty.pipe';
import { GenericPopoverComponent } from '../generic-popover/generic-popover.component';
@Component({
  selector: 'app-generic-widget-table',
  imports: [CommonModule, GenericPopoverComponent],
  templateUrl: './generic-widget-table.component.html',
  styleUrl: './generic-widget-table.component.css'
})
export class GenericWidgetTableComponent implements OnChanges {




  @Input() title: string = '';
  @Input() displayedColumns: any[] = [];
  @Input() data: any[] = [];
  arrayToNames = new ArrayToPropertyPipe();
  filteredData: any = []

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && this.data?.length) {
      
      this.filteredData = this.data.slice(0, 10);
    }
  }


  getValue(item: any): string {
  if (!item) return '';

  if (Array.isArray(item)) return this.arrayToNames.transform(item);

  if (typeof item === 'object') return item.name || item.title || item.userFriendlyName || JSON.stringify(item);

  return item;
}

  getPopoverCaption(col: any): string {
    if (!col.popover) {
      return 'Caption Not Available';
    }
    return col.popover.caption;
  }
  viewMode: 'card' | 'list' = 'list';

  setViewMode(mode: 'card' | 'list') {
    this.viewMode = mode;
  }

}
