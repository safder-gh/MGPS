import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { BranchService } from '../../../features/branches/branch.service';
import { Branch } from '../../../features/branches/branch.model';
import { AuthService } from '../../services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-branch-selector',
  imports: [CommonModule, FormsModule],
  templateUrl: './branch-selector.component.html',
  styleUrl: './branch-selector.component.css',
})
export class BranchSelectorComponent implements OnInit {
  constructor(
    private apiService: BranchService,
    private authService: AuthService,
    private toastr: ToastrService,
  ) {}
  branches: Branch[] = [];
  @ViewChild('branchSelect', { static: false }) branchSelect!: ElementRef;
  ngOnInit(): void {
    this.loadData();
  }
  ngAfterViewInit() {}
  OnBranchChange(event: any) {
    this.apiService.branchChangeSubject.next(Number(event.target.value));
  }
  loadData() {
    this.apiService.getByUserId(this.authService.user?.id!).subscribe({
      next: (res) => {
        this.branches = res.data;
        this.apiService.currentBranch = res.data[0].id!;
        setTimeout(() => {
          if (this.branchSelect) {
            this.apiService.branchChangeSubject.next(
              this.branchSelect.nativeElement.value,
            );
          }
        });
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(JSON.stringify(err));
        console.error('HTTP Status:', err.status);
        console.error('Status Text:', err.statusText);
        console.error('URL:', err.url);
        console.error('Error Body:', err.error); // often your API’s JSON
        console.error('Complete Error:', err); //
      },
    });
  }
}
