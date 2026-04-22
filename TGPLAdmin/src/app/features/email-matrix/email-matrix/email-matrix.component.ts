import {
  Component,
  OnInit,
  OnChanges,
  SimpleChanges,
  Input,
  Output,
  EventEmitter,
  Optional,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { EmailMatrix } from '../email-matrix.model';
import { EmailMatrixService } from '../email-matrix.service';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { multiEmailValidator } from '../../../core/shared/validators/multi-email.validator';
import { ApiResponse } from '../../../core/models/ApiResponse';

@Component({
  selector: 'app-email-matrix',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './email-matrix.component.html',
  styleUrl: './email-matrix.component.css',
})
export class EmailMatrixComponent implements OnInit, OnChanges {
  @Input() categoryId: number | undefined;
  @Input() emailType: number | undefined;
  @Input() initialData: EmailMatrix | null | undefined;
  /** When set (e.g. Enquiry Types list), checkbox can apply Save to every category id. */
  @Input() bulkCategoryIds: number[] | null = null;
  @Output() saveSuccess = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  form!: FormGroup;
  saving = false;
  /** When true and bulkCategoryIds is set, Save posts the matrix for all ids (Feedback type). */
  applyToAllEnquiryTypes = false;
  private effectiveCategoryId: number | undefined;
  private effectiveEmailType: number | undefined;
  /** Route /email-matrix only: stored record for load + update (emailType=2, no categoryId) */
  private loadedData: EmailMatrix | null = null;
  private isRouteMode = false;

  constructor(
    @Optional() private route: ActivatedRoute | null,
    private fb: FormBuilder,
    private toastr: ToastrService,
    private emailMatrixService: EmailMatrixService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      to: ['', [Validators.required, multiEmailValidator()]],
      cc: ['', [multiEmailValidator()]],
      bcc: ['', [multiEmailValidator()]],
    });
    // Modal from list (Service Category, Complaint Category, Enquiry Types): use their id and type, data from parent
    if (this.categoryId != null && this.emailType != null) {
      this.isRouteMode = false;
      this.effectiveCategoryId = this.categoryId;
      this.effectiveEmailType = this.emailType;
      this.patchForm(this.initialData);
    } else {
      this.isRouteMode = true;
      this.effectiveEmailType = 2;
      this.effectiveCategoryId = undefined;
      this.emailMatrixService
        .getByCategoryIdAndType(null, 2)
        .subscribe({
          next: (res) => {
            const data = res.data ?? null;
            // Route shows only the default record (no categoryId). Never show service/category-specific data.
            const isDefaultRecord =
              data == null || data.categoryId == null || data.categoryId === undefined;
            this.loadedData = isDefaultRecord ? data : null;
            this.patchForm(this.loadedData);
          },
          error: () => {},
        });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.form && changes['initialData']) {
      this.patchForm(this.initialData);
    }
    if (changes['categoryId'] || changes['emailType']) {
      if (this.categoryId != null && this.emailType != null) {
        this.isRouteMode = false;
        this.effectiveCategoryId = this.categoryId;
        this.effectiveEmailType = this.emailType;
      }
    }
  }

  private patchForm(data: EmailMatrix | null | undefined): void {
    const toPatch = data
      ? {
          to: data.to ?? '',
          cc: data.cc ?? '',
          bcc: data.bcc ?? '',
        }
      : { to: '', cc: '', bcc: '' };
    this.form.patchValue(toPatch);
  }

  onApplyToAllToggle(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.applyToAllEnquiryTypes = input.checked;
  }

  private saveBulkForAllEnquiryTypes(): void {
    if (!this.bulkCategoryIds?.length || this.isRouteMode) {
      return;
    }
    const to = this.form.get('to')!.value as string;
    const cc = this.form.get('cc')?.value as string | undefined;
    const bcc = this.form.get('bcc')?.value as string | undefined;
    const emailType = this.effectiveEmailType ?? 2;

    const ids = [...new Set(this.bulkCategoryIds)];
    this.saving = true;
    const requests = ids.map((categoryId) =>
      this.emailMatrixService
        .create({ to, cc, bcc, emailType, categoryId })
        .pipe(
          catchError((err: HttpErrorResponse) =>
            of<ApiResponse<unknown>>({
              responseStatus: 0,
              responseCode: 0,
              message:
                (err.error &&
                typeof err.error === 'object' &&
                'message' in err.error
                  ? (err.error as { message?: string }).message
                  : null) ??
                (typeof err.error === 'string' ? err.error : null) ??
                err.message ??
                'Failed to save.',
              data: null as unknown,
            })
          )
        )
    );

    forkJoin(requests).subscribe({
      next: (responses) => {
        this.saving = false;
        const failed = responses.filter((r) => r.responseStatus === 0);
        if (failed.length > 0) {
          this.toastr.error(
            failed.length === responses.length
              ? failed[0].message ?? 'Failed to save for all enquiry types.'
              : `${failed.length} of ${responses.length} saves failed. ${failed[0].message ?? ''}`
          );
          return;
        }
        this.toastr.success(
          responses[0]?.message ??
            `Email Matrix saved for all ${responses.length} enquiry types.`
        );
        this.applyToAllEnquiryTypes = false;
        this.form.reset();
        this.saveSuccess.emit();
      },
      error: () => {
        this.saving = false;
        this.toastr.error('Failed to save Email Matrix.');
      },
    });
  }

  onSave(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (
      !this.isRouteMode &&
      this.applyToAllEnquiryTypes &&
      (this.bulkCategoryIds?.length ?? 0) > 0
    ) {
      this.saveBulkForAllEnquiryTypes();
      return;
    }
    const payload = {
      to: this.form.get('to')!.value as string,
      cc: this.form.get('cc')?.value as string | undefined,
      bcc: this.form.get('bcc')?.value as string | undefined,
      emailType: this.effectiveEmailType ?? 2,
      categoryId: this.effectiveCategoryId,
    };
    if (payload.categoryId == null) delete payload.categoryId;

    // Backend upserts via POST /EmailMatrix (AddEmailMatrixCommand); there is no PUT by id.
    this.saving = true;
    const req = this.emailMatrixService.create(payload);

    req.subscribe({
      next: (res) => {
        this.saving = false;
        if (res.responseStatus === 0) {
          this.toastr.error(res.message ?? 'Failed to save.');
          return;
        }
        this.toastr.success(res.message ?? 'Saved successfully.');
        if (this.isRouteMode) {
          this.emailMatrixService.getByCategoryIdAndType(null, 2).subscribe({
            next: (r) => {
              const data = r.data ?? null;
              const isDefaultRecord =
                data == null || data.categoryId == null || data.categoryId === undefined;
              this.loadedData = isDefaultRecord ? data : null;
              this.patchForm(this.loadedData);
            },
          });
        } else {
          this.form.reset();
          this.saveSuccess.emit();
        }
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        const msg =
          (err.error &&
          typeof err.error === 'object' &&
          'message' in err.error
            ? (err.error as { message?: string }).message
            : null) ??
          (typeof err.error === 'string' ? err.error : null) ??
          err.message ??
          'Failed to save.';
        this.toastr.error(msg);
      },
    });
  }

  onCancelClick(): void {
    this.applyToAllEnquiryTypes = false;
    this.form.reset();
    this.effectiveCategoryId = undefined;
    this.effectiveEmailType = undefined;
    this.cancel.emit();
  }
}
