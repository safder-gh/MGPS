import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-generic-image-view',
  imports: [],
  templateUrl: './generic-image-view.component.html',
  styleUrl: './generic-image-view.component.css',
})
export class GenericImageViewComponent {
  @Input() source: string = '';
  @Input() class: string = 'img-fluid img-thumbnail';
  @Input() id: number | undefined;
  @Output() onRemove = new EventEmitter<number>();
  remove() {
    this.onRemove.emit(this.id);
  }
}
