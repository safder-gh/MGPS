import { CommonModule } from '@angular/common';
import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WebApiPermissions } from './permission.model';

@Component({
  selector: 'app-permission-matrix',
  imports: [CommonModule, FormsModule],
  templateUrl: './generic-webapi-permission.component.html',
})
export class GenericWebapiPermissionComponent implements OnChanges {
  @Input() data: WebApiPermissions[] = [];
  @Input() labelField: string = 'permission';

  @Output() save = new EventEmitter<any[]>();

  groupedData: { [key: string]: any[] } = {};
  groups: string[] = [];
  activeTab!: string;

  ngOnChanges() {
    if (this.data?.length) {
      this.groupData();
    }
  }

  private groupData() {
    this.groupedData = {};

    this.data.forEach((item) => {
      const result = item.permission.includes('.')
        ? item.permission.split('.')[1]
        : item.permission;
      const group = result;

      if (!this.groupedData[group]) {
        this.groupedData[group] = [];
      }

      this.groupedData[group].push(item);
    });

    this.groups = Object.keys(this.groupedData).sort();
    this.activeTab = this.groups[0];
  }

  onSave() {
    this.save.emit(this.data);
  }

  selectAll(group: string) {
    this.groupedData[group].forEach((item) => (item.allowed = true));
  }

  unselectAll(group: string) {
    this.groupedData[group].forEach((item) => (item.allowed = false));
  }
  getSelectedIds(): { id: number; allowed: boolean }[] {
    const ids: { id: number; allowed: boolean }[] = [];
    this.data.forEach((cb) => {
      ids.push({ id: cb.webApiPermissionsId, allowed: cb.allowed });
    });
    return ids;
  }
}
