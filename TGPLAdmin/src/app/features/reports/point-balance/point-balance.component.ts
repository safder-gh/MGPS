import { Component } from '@angular/core';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericReportComponent } from '../../../core/shared/generic-report/generic-report.component';
import { FormField } from '../../../core/shared/form-field.model';
import { EnumToBaseListPipe } from '../../../core/shared/enum-to-base-list.pipe';

@Component({
  selector: 'app-point-balance',
  imports: [GenericReportComponent],
  templateUrl: './point-balance.component.html',
  styleUrl: './point-balance.component.css',
})
export class PointBalanceComponent {
  constructor() {}
  enumToBaseList = new EnumToBaseListPipe();
  spName: string = 'SPGetPointBalanceForReport';
  title: string = 'Point Balance';
  data: any[] = [];
  //fromDate = new Date();

  params: { key: string; value: string }[] = [
    {
      key: 'start',
      value: this.addDayInDate(undefined, -7).toISOString().substring(0, 10),
    },
    {
      key: 'end',
      value: new Date().toISOString().substring(0, 10),
    },
    {
      key: 'minpoint',
      value: '1000',
    },
  ];
  filters: FormField<any>[] = [
    {
      key: 'start',
      label: 'From',
      type: 'date',
      defaultValue: this.addDayInDate(undefined, -7)
        .toISOString()
        .substring(0, 10),
    },
    {
      key: 'end',
      label: 'To',
      type: 'date',
      defaultValue: new Date().toISOString().substring(0, 10),
    },
    {
      key: 'minpoint',
      label: 'Earned Points',
      type: 'number',
      defaultValue: '100',
    },
  ];

  columns: ColumnDef<any>[] = [
    {
      field: 'Name',
      caption: 'Name',
      enableSearch: true,
      actions: [],
    },
    {
      field: 'EmbossLine',
      caption: 'EmbossLine',
      enableSearch: true,
      actions: [],
    },
    {
      field: 'EngineNo',
      caption: 'EngineNo',
      enableSearch: true,
      actions: [],
    },
    {
      field: 'Vehicle',
      caption: 'Vehicle',
      enableSearch: true,
      actions: [],
    },
    {
      field: 'ChasisNo',
      caption: 'ChasisNo',
      enableSearch: true,
      actions: [],
    },
    {
      field: 'MobileNumber',
      caption: 'Mobile',
      enableSearch: true,
      actions: [],
    },
    {
      field: 'PointsEarned',
      caption: 'Points Earned',
      enableSearch: true,
      actions: [],
    },
    {
      field: 'PointsRedeem',
      caption: 'Points Redeem',
      enableSearch: true,
      actions: [],
    },
    {
      field: 'Balance',
      caption: 'Balance',
      enableSearch: true,
      actions: [],
    },
    {
      field: 'OpeningBalance',
      caption: 'Opening Balance',
      enableSearch: true,
      actions: [],
    },
  ];

  defaultValues: { key: string; value: string }[] | undefined = [];
  onFiltered(filters: { key: string; value: string }[]) {
    this.params.forEach((p) => {
      const param: { key: string; value: string } | undefined = filters.find(
        (f) => f.key == p.key
      );
      if (param) {
        if (!(param.value == null || param.value == '')) {
          p.value = param.value;
        }
      }
    });

    this.params = [...this.params];
  }
  // private formatDate(date: Date): string {
  //   // ✅ ensure local timezone (not UTC)
  //   // const tzOffset = date.getTimezoneOffset() * 60000;
  //   // return new Date(date.getTime() - tzOffset).toISOString().slice(0, 10);
  //   return date.toISOString().split('T')[0];
  // }
  private addDayInDate(date: Date = new Date(), day: number): Date {
    let refDate = date;
    date = new Date(refDate.setDate(refDate.getDate() + day));
    return date;
  }
}
