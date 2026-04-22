import { Component, Input } from '@angular/core';
import { NgbPopoverModule } from '@ng-bootstrap/ng-bootstrap';
import { PopoverDef } from '../columns.model';
import { CommonModule, NgFor } from '@angular/common';

@Component({
  selector: 'app-generic-popover',
  imports: [NgbPopoverModule, NgFor, CommonModule],
  templateUrl: './generic-popover.component.html',
  styleUrl: './generic-popover.component.css',
})
export class GenericPopoverComponent {
  @Input() caption: string = '<i class="bi-pencil"></i>';
  @Input() entity: any;
  @Input() popInfo?: PopoverDef;
  getTitle() {
    if (this.entity) {
      return this.entity[this.popInfo?.entity]
        ? this.entity[this.popInfo?.entity][this.popInfo!.headerField]
          ? this.entity[this.popInfo?.entity][this.popInfo!.headerField]
          : 'Invalid headerField'
        : 'Invalid Entity';
    }
  }
}
