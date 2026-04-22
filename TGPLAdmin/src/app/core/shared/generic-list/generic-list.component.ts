import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { Base } from '../base.model';
import { CommonModule, NgFor } from '@angular/common';
import { ColumnDef } from '../columns.model';
import { FormsModule } from '@angular/forms';
import { ArrayToPropertyPipe } from '../arrayToProperty.pipe';
import { GenericActions } from '../generic-action.model';
import { GenericPopoverComponent } from '../generic-popover/generic-popover.component';
import Swal from 'sweetalert2';
import { GenericFilterComponent } from '../generic-filter/generic-filter.component';
import { FormField } from '../form-field.model';
import * as XLSX from 'xlsx';
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';

// Required for fonts to load
//(pdfMake as any).vfs = pdfFonts.vfs;
import { saveAs } from 'file-saver';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { environment } from '../../../../environments/environment';
import { RatingViewComponent } from '../rating-view/rating-view.component';

@Component({
  selector: 'app-generic-list',
  imports: [
    NgFor,
    CommonModule,
    FormsModule,
    GenericPopoverComponent,
    GenericFilterComponent,
    RatingViewComponent,
  ],
  templateUrl: './generic-list.component.html',
  styleUrl: './generic-list.component.css',
})
export class GenericListComponent<T extends Base> implements OnInit, OnChanges {
  constructor(private sanitizer: DomSanitizer) {}
  ngOnInit(): void {
    //this.filteredData = this.data;
  }
  @ViewChild('genericFilter')
  genericFilter!: GenericFilterComponent<any>;
  viewMode: 'card' | 'list' = 'list';

  setViewMode(mode: 'card' | 'list') {
    this.viewMode = mode;
  }
  private appUrl = environment.appUrl;
  arrayToNames = new ArrayToPropertyPipe();
  searchTerm: string = '';
  @Input() title: string = '';
  @Input() heading: string = 'name';
  @Input() showAddNew: boolean = true;
  @Input() showSelectionBox: boolean = false;
  @Input() showUpload: boolean = false;

  @Input() data: T[] = [];
  @Input() baseList: Base[] = [];
  @Output() baseSelect = new EventEmitter<number>();
  @Input() defaultValues: { key: string; value: string }[] | undefined =
    undefined;
  @Input() filters: FormField<T>[] = [];
  filteredData: T[] = [];
  @Input() displayedColumns: ColumnDef<T>[] = [];
  @Output() actionClick = new EventEmitter<{ action: string; item: T }>();
  @Input() actions: GenericActions<T>[] = [
    {
      label: 'Edit',
      icon: 'bi-pencil',
      class: 'btn btn-sm btn-outline-primary flex-fill',
      onClick: (T) => this.openEdit(T.id!),
    },
    {
      label: 'Delete',
      icon: 'bi-trash',
      class: 'btn btn-sm btn-outline-danger flex-fill',
      onClick: (T) => this.delete(T.id!),
    },
  ];
  @Output() onFiltered = new EventEmitter<{ key: string; value: string }[]>();
  @Output() onAddNew = new EventEmitter<void>();
  @Output() onUpload = new EventEmitter<void>();
  @Output() onEdit = new EventEmitter<number>();
  @Output() onDelete = new EventEmitter<number>();
  openEdit(id: number) {
    this.onEdit.emit(id);
  }
  async delete(id: number) {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    });
    if (result.isConfirmed) {
      this.onDelete.emit(id);
    }
    // else if (result.dismiss === Swal.DismissReason.cancel) {
    //   Swal.fire('Cancelled', 'Your action was cancelled :)', 'error');
    // }
  }
  onBaseSelect(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.baseSelect.emit(Number(value));
  }
  handleAction(action: GenericActions<T>, item: T) {
    if (action.onClick) {
      action.onClick(item);
      return;
    }
    if (action.eventName) {
      if (action.eventName == 'delete') {
        this.delete(item.id!);
        return;
      }
      if (action.eventName == 'update') {
        this.openEdit(item.id!);
        return;
      }
      this.actionClick.emit({ action: action.eventName, item });
    }
  }

  addNew() {
    this.onAddNew.emit();
  }
  onSearch() {
    this.filteredData = this.filterData();
  }
  ngOnChanges(changes: SimpleChanges): void {
    // When parent updates the users input, reapply filtering
    if (changes['data']) {
      // Fix: Ensure filteredData is always an array, even if data is null/undefined
      this.filteredData = this.filterData() || [];
    }
  }
  getValue(item: any, key: any): string {
    // Object.keys(item).forEach((k: string) => {
    //   this.displayedColumns.forEach((col) => {
    //     console.log(col.field, key, col.field == key);
    //   });
    // });
    return Array.isArray(item[key])
      ? this.arrayToNames.transform(item[key])
      : item[key];
  }
  getTitle(item: T): string {
    return item[this.heading];
  }
  getCaption(item: ColumnDef<T>): string {
    if (Array.isArray(item.caption)) {
      return item.caption.join(',');
    } else {
      return item.caption;
    }
  }
  getHTML(item: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(item);
  }
  getPopoverCaption(col: any): string {
    if (!col.popover) {
      return 'Caption Not Available';
    }
    return col.popover.caption;
  }
  // getCaption(item: ColumnDef<T>): string {
  //   if (Array.isArray(item.caption)) {
  //     return item.caption.join(',');
  //   } else {
  //     return item.caption;
  //   }
  // }
  // private filterData(): any[] {
  //   // Fix: Ensure data is always an array to prevent null/undefined errors
  //   if (!this.data || !Array.isArray(this.data)) {
  //     return [];
  //   }

  //   const term = this.searchTerm.toLowerCase().trim();
  //   if (!term) return this.data;

  //   const searchableFields = this.displayedColumns
  //     .filter((col) => col.enableSearch)
  //     .map((col) => col.field);

  //   return this.data.filter((item) =>
  //     searchableFields.some((field) => {
  //       const value = item[field];
  //       return value && value.toString().toLowerCase().includes(term);
  //     }),
  //   );
  // }
  private filterData(): any[] {
    // Fix: Ensure data is always an array to prevent null/undefined errors
    if (!this.data || !Array.isArray(this.data)) {
      return [];
    }

    const term = this.searchTerm.toLowerCase().trim();
    if (!term) return this.data;

    // 🔹 ADDITION: normalize search term for phone numbers
    const normalizedTerm = term.startsWith('0')
      ? '92' + term.substring(1)
      : term;

    const searchableFields = this.displayedColumns
      .filter((col) => col.enableSearch)
      .map((col) => col.field);

    return this.data.filter((item) =>
      searchableFields.some((field) => {
        const value = item[field];
        if (!value) return false;

        const valueStr = value.toString().toLowerCase();

        // ✅ EXISTING behavior (DO NOT TOUCH)
        if (valueStr.includes(term)) return true;

        // 🔹 ADDITION: allow 0321 → 92321 match
        return valueStr.includes(normalizedTerm);
      }),
    );
  }

  private formatData(): T[] {
    const filtered = this.filteredData.map((u) => {
      const result: any = {};
      this.displayedColumns.forEach((p) => {
        if (p.fieldType == 'popover') {
          return p.popover?.fields.forEach((f) => {
            return (result[p.caption] = u[p.field][f]);
          });
        } else {
          return (result[p.caption] = u[p.field as keyof typeof u]);
        }
      });
      return result;
    });
    return filtered;
  }
  downloadExcell(): void {
    if (this.filteredData.length == 0) return;
    const title = this.title == '' ? 'UnKnown' : this.title;
    const filtered = this.formatData();
    // 1️⃣ Convert JSON to worksheet
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(filtered);

    // 2️⃣ Create a workbook and append the sheet
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, title);

    // 3️⃣ Generate Excel file buffer
    const excelBuffer: any = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });

    // 4️⃣ Save file
    const data: Blob = new Blob([excelBuffer], {
      type: 'application/octet-stream',
    });
    saveAs(data, title + 'List.xlsx');
  }
  downloadWord(): void {
    if (this.filteredData.length == 0) return;
    const title = this.title == '' ? 'UnKnown' : this.title;
    const filtered = this.formatData();

    const headerRow = new TableRow({
      children: Object.keys(filtered[0]).map((key) => {
        return new TableCell({
          width: { size: 20, type: WidthType.PERCENTAGE },
          children: [
            new Paragraph({
              children: [new TextRun({ text: key.toUpperCase(), bold: true })],
            }),
          ],
        });
      }),
    });

    const dataRows = filtered.map(
      (data) =>
        new TableRow({
          children: Object.keys(data).map(
            (key) =>
              new TableCell({
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: String(data[key as keyof typeof data] ?? ''), // handles null/undefined
                      }),
                    ],
                  }),
                ],
              }),
          ),
        }),
    );
    const table = new Table({
      rows: [headerRow, ...dataRows],
    });
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: title + ' Report', bold: true, size: 36 }),
              ],
            }),
            new Paragraph(' '),
            table,
          ],
        },
      ],
    });
    Packer.toBlob(doc).then((blob) => {
      saveAs(blob, title + 'Report.docx');
    });
  }
  downloadPDF() {
    if (this.filteredData.length == 0) return;
    (pdfMake as any).vfs = pdfFonts.vfs;
    const title = this.title == '' ? 'UnKnown' : this.title;
    const filtered = this.formatData();
    const headers = Object.keys(filtered[0]);

    const body = [
      // Header row
      headers.map((key) => ({
        text: key.toUpperCase(),
        bold: true,
        fillColor: '#eeeeee',
      })),
      // Data rows
      ...filtered.map((data) =>
        headers.map((key) => String(data[key as keyof typeof data] ?? '')),
      ),
    ];

    const docDefinition: any = {
      pageSize: 'A4',
      pageOrientation: 'portrait',
      pageMargins: [20, 20, 20, 20],
      content: [
        { text: title + ' Report', style: 'header', alignment: 'center' },
        { text: '\n' },
        {
          table: {
            headerRows: 1,
            widths: headers.map(() => `${100 / headers.length}%`),
            body,
          },
          layout: {
            fillColor: (rowIndex: number) =>
              rowIndex === 0 ? '#f0f0f0' : null,
          },
        },
      ],
      styles: {
        header: { fontSize: 18, bold: true },
      },
      defaultStyle: {
        fontSize: 10,
      },
    };

    pdfMake.createPdf(docDefinition).download(title + 'Report.pdf');
  }
  public getFooter(item: ColumnDef<T>): string {
    var total: number = 0;
    if (item.footer && item.footer == true) {
      this.filteredData.forEach((data) => {
        if (data[item.field] && typeof data[item.field] == 'number') {
          total += data[item.field];
        }
      });
      return total > 0 ? total.toFixed(2).toString() : '0.0';
    }
    return '';
  }
  getWithUrl(item: string) {
    return `${this.appUrl}${item}`;
  }
  // openFilter() {
  //   this.genericFilter.open();
  // }
}
