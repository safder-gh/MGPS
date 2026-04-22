import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-generic-csv-modal',
  imports: [CommonModule],
  templateUrl: './generic-csv-modal.component.html',
  styleUrl: './generic-csv-modal.component.css'
})
export class GenericCsvModalComponent {
 @Input() rows: string[][] = [];
  @Input() filename: string = '';
  @Input() showModal: boolean = false;

  @Output() close = new EventEmitter<void>();

  previewLimit = 50;

  closeModal() {
    this.close.emit();
  }

  getPreviewRows(): string[][] {
    if (!this.rows || this.rows.length === 0) return [];
    return this.rows.slice(0, this.previewLimit + 1);
  }
}
