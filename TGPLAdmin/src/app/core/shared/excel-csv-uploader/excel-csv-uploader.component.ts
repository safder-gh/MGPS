import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import * as XLSX from 'xlsx';

export interface FieldRule {
  name: string;
  dataType: 'string' | 'number' | 'date' | 'boolean';
  required: boolean;
  maxLength?: number;
}

@Component({
  selector: 'app-excel-csv-uploader',
  templateUrl: './excel-csv-uploader.component.html',
  imports: [CommonModule],
})
export class ExcelCsvUploaderComponent implements OnChanges {
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['rules'] && this.fileInput) {
      this.fileInput.nativeElement.value = '';
      this.parsedData = [];
    }
  }
  @Input() rules: FieldRule[] = [];
  @Output() dataValidated = new EventEmitter<any[]>();
  @ViewChild('dataTable') dataTable!: ElementRef<HTMLTableElement>;
  @ViewChild('fileInput') fileInput!: ElementRef;
  parsedData: any[] = [];
  errors: string[] = [];

  onFileChange(evt: any) {
    const file = evt.target.files[0];
    this.errors = [];

    const reader = new FileReader();

    reader.onload = (e: any) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });

      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet);

      this.validate(json);
    };

    reader.readAsArrayBuffer(file);
  }

  validate(rows: any[]) {
    const validated: any[] = [];

    rows.forEach((row, index) => {
      const obj: any = {};
      let hasError = false;

      this.rules.forEach((rule) => {
        const value = row[rule.name];

        // Required validation
        if (
          rule.required &&
          (value === null || value === undefined || value === '')
        ) {
          this.errors.push(`Row ${index + 1}: ${rule.name} is required`);
          hasError = true;
          return;
        }

        // Skip type validation if empty and optional
        if (!value) {
          obj[rule.name] = null;
          return;
        }

        // Type validation
        switch (rule.dataType) {
          case 'number':
            if (isNaN(value)) {
              this.errors.push(
                `Row ${index + 1}: ${rule.name} must be a number`
              );
              hasError = true;
            } else {
              obj[rule.name] = Number(value);
            }
            break;

          case 'date':
            const dateVal = new Date(value);
            if (isNaN(dateVal.getTime())) {
              this.errors.push(`Row ${index + 1}: ${rule.name} must be a date`);
              hasError = true;
            } else {
              obj[rule.name] = value;
            }
            break;

          case 'boolean':
            if (
              !(
                value.toString().toLowerCase() == 'true' ||
                value.toString().toLowerCase() == 'false' ||
                value.toString().toLowerCase() == '0' ||
                value.toString().toLowerCase() == '1'
              )
            ) {
              this.errors.push(
                `Row ${index + 1}: ${rule.name} must be boolean (true/false)`
              );
              hasError = true;
            } else {
              obj[rule.name] = value.toString().toLowerCase() === 'true';
            }
            break;

          default:
            obj[rule.name] = value;
        }
      });

      if (!hasError) {
        validated.push(obj);
      }
    });

    this.parsedData = validated;

    // if (this.errors.length === 0) {
    //   this.dataValidated.emit(validated);
    // }
  }
  getValue(row: any, prop: string): string {
    let field: FieldRule = this.rules.filter((f) => f.name == prop)[0];
    if (field.dataType == 'string' && field.maxLength) {
      return row[prop].toString().padStart(field.maxLength, '0');
    }
    if (field.dataType == 'boolean') {
      return row[prop] == 'true' || '1' ? '1' : '0';
    } else {
      return row[prop];
    }
  }
  getJsonFromRenderedTable(): any[] {
    const table: HTMLTableElement = this.dataTable.nativeElement;
    const headers = Array.from(table.querySelectorAll('thead th')).map((h) =>
      h.textContent?.trim()
    );
    const rows = Array.from(table.querySelectorAll('tbody tr'));

    return rows.map((row) => {
      const cells = Array.from(row.querySelectorAll('td'));
      const obj: any = {};
      cells.forEach((cell, i) => {
        if (headers[i]) obj[headers[i]] = cell.textContent?.trim();
      });
      return obj;
    });
  }
}
