import { Component, inject } from '@angular/core';
import { GenericListConfig } from '../../../core/shared/generic-list-config';
import { ColumnDef } from '../../../core/shared/columns.model';
import { GenericListComponent } from '../../../core/shared/generic-list/generic-list.component';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../core/shared/modal/modal.component';
import { EnquiryTypesService } from '../EnquiryTypes.service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../users/user.service';
import { Base } from '../../../core/shared/base.model';
import { HttpErrorResponse } from '@angular/common/http';
import { GenericActions } from '../../../core/shared/generic-action.model';
import { EmailMatrixService } from '../../email-matrix/email-matrix.service';
import { EmailMatrixComponent } from '../../email-matrix/email-matrix/email-matrix.component';
import { EmailMatrix, EmailType } from '../../email-matrix/email-matrix.model';

declare var $: any;

@Component({
  selector: 'app-EnquiryTypes-list',
  imports: [
    FormsModule,
    GenericListComponent,
    ModalComponent,
    EmailMatrixComponent,
  ],
  templateUrl: './EnquiryTypes-list.component.html',
  styleUrl: './EnquiryTypes-list.component.css',
})
export class EnquiryTypesListComponent implements GenericListConfig<Base> {
  private emailMatrixService = inject(EmailMatrixService);
  authService = inject(AuthService);
  userService = inject(UserService);

  constructor(
    private apiService: EnquiryTypesService,
    private toastr: ToastrService,
  ) {
    this.loadData();
  }

  typeName = 'EmailMatrix';
  title = 'Feedback Type';
  columns: ColumnDef<Base>[] = [
    { field: 'name', caption: 'Name', enableSearch: true },
  ];
  additionalActions: GenericActions<Base>[] = [
    {
      label: 'Email Matrix',
      icon: 'bi-envelope-at',
      class: 'btn btn-sm btn-outline-info flex-fill',
      tooltip: 'Email Matrix',
      onClick: (item) => this.openEmailMatrixModal(item),
    },
  ];
  data: Base[] = [];
  selectedData: Base = { name: '' };

  emailMatrixCategoryId: number | undefined;
  emailMatrixEmailType: number | undefined;
  emailMatrixInitialData: EmailMatrix | null = null;
  /** Fresh form per open: categoryId = row id, emailType = FEEDBACK (9) */
  emailMatrixModalKey = 0;

  openEmailMatrixModal(item: Base) {
    // API may return `id` or `Id` (PascalCase). We normalize here to avoid wrong category mapping.
    const categoryId = (item.id ?? (item as any)?.Id ?? 0) as number; // 0..5 (General..Bug)
    const emailType = EmailType.FEEDBACK; // 9
    this.emailMatrixCategoryId = categoryId;
    this.emailMatrixEmailType = emailType;
    this.emailMatrixInitialData = null;
    this.emailMatrixService
      .getByCategoryIdAndType(categoryId, emailType)
      .subscribe({
        next: (res) => {
          if (res.data != null) {
            this.emailMatrixInitialData = res.data;
            this.emailMatrixModalKey = Date.now();
            $('#emailMatrixModal').modal('show');
            return;
          }
          this.emailMatrixInitialData = null;
          this.emailMatrixModalKey = Date.now();
          $('#emailMatrixModal').modal('show');
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(err.message ?? 'Failed to load Email Matrix.');
        },
      });
  }

  onEmailMatrixSaveSuccess() {
    this.emailMatrixModalKey = 0;
    $('#emailMatrixModal').modal('hide');
    this.loadData();
  }

  onEmailMatrixCancel() {
    this.emailMatrixModalKey = 0;
    $('#emailMatrixModal').modal('hide');
  }

  onEdit(_id: number) {}
  onDelete(_id: number) {}
  onAddNew() {}
  onCancel() {}
  saveData(_data: Base) {}

  /** Ids for Feedback (9) Email Matrix bulk apply — all rows in the enquiry types list. */
  get enquiryTypeIdsForBulk(): number[] {
    return [
      ...new Set(
        this.data
          .map((d) => (d.id ?? (d as { Id?: number }).Id) as number)
          .filter((id) => id != null && !Number.isNaN(Number(id))),
      ),
    ];
  }

  loadData() {
    this.apiService.getAllTypes().subscribe({
      next: (res) => {
        this.data = res.data ?? [];
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message ?? 'Failed to load enquiry types.');
      },
    });
  }
}
