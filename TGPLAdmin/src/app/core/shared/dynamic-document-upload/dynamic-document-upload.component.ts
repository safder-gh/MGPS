import { CommonModule } from '@angular/common';
import {
  Component,
  forwardRef,
  Input,
  EventEmitter,
  Output,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DocType } from '../../../features/Car/Car.model';
import { environment } from '../../../../environments/environment';

export interface DocumentFile {
  docTypeId: number;
  file: File;
}

@Component({
  selector: 'app-generic-document-upload',
  templateUrl: './dynamic-document-upload.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DynamicDocumentUploadComponent),
      multi: true,
    },
  ],
  imports: [CommonModule],
})
export class DynamicDocumentUploadComponent implements ControlValueAccessor {
  private appUrl = environment.appUrl;
  @Input() documents: DocType[] = [];

  @Output() documentRemoved = new EventEmitter<number>();

  files: DocumentFile[] = [];

  private onChange: (value: DocumentFile[]) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: DocumentFile[]): void {
    this.files = value || [];
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  onFileChange(event: any, doc: DocType) {
    const file = event.target.files[0];
    const maxSize = 10 * 1024 * 1024;
    if (!file) return;
    if (file.size > maxSize) {
      alert(`${file.name} must be less than 10MB`);
      return;
    }
    const existing = this.files.find((f) => f.docTypeId === doc.docTypeId);

    if (existing) {
      existing.file = file;
    } else {
      this.files.push({
        docTypeId: doc.docTypeId,
        file: file,
      });
    }

    this.onChange(this.files);
  }

  removeExisting(doc: DocType) {
    doc.documentUrl = '';
    this.documentRemoved.emit(doc.id);
  }
  getWithUrl(item: string) {
    return `${this.appUrl}${item}`;
  }
}
