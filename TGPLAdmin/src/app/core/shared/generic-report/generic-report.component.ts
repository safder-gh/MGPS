import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { GenericListComponent } from '../generic-list/generic-list.component';
import { ColumnDef } from '../columns.model';
import { FormField } from '../form-field.model';
import { GenericReportService } from './generic-report.service';
import { ToastrService } from 'ngx-toastr';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiResponse } from '../../models/ApiResponse';
import { GenericActions } from '../generic-action.model';

@Component({
  selector: 'app-generic-report',
  imports: [GenericListComponent],
  templateUrl: './generic-report.component.html',
  styleUrl: './generic-report.component.css',
})
export class GenericReportComponent implements OnInit, OnChanges {
  constructor(
    private apiService: GenericReportService<any>,
    private toastr: ToastrService
  ) {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['params']) {
      this.loadData();
    }
  }
  ngOnInit(): void {
    //this.loadData();
  }
  @Input() spName!: string;
  @Input() params: { key: string; value: string }[] = [];
  @Input() title: string = 'Report';
  @Input() data: any[] = [];
  @Input() displayedColumns: ColumnDef<any>[] = [];
  @Input() filters: FormField<any>[] = [];
  @Input() defaultValues: { key: string; value: string }[] | undefined = [];
  @Output() onFiltered = new EventEmitter<{ key: string; value: string }[]>();
  actions: GenericActions<any>[] = [];
  loadData() {
    this.apiService
      .post<ApiResponse<any>>({
        spName: this.spName,
        parameters: this.params,
      })
      .subscribe({
        next: (res) => {
          let data: any[] = res.data;

          if (
            data &&
            data.length > 0 &&
            (!this.displayedColumns || this.displayedColumns.length == 0)
          ) {
            this.displayedColumns = [];
            Object.keys(data[0]).forEach((key) => {
              this.displayedColumns.push({
                field: key,
                caption: key,
                enableSearch: true,
                actions: [],
              });
            });
          }
          //console.log(JSON.stringify(this.displayedColumns));
          this.data = data;
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(err.message, 'Error');
        },
      });
  }
}
