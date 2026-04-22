import { Component } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-passwordchange',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './passwordchange.component.html',
  styleUrl: './passwordchange.component.css',
})
export class PasswordChangeComponent {
  loginForm: FormGroup;
imageUrl: string = environment.mainImage;
  constructor(
    private auth: AuthService,
    private fb: FormBuilder,
    private router: Router,
    private toastr: ToastrService
  ) {
    this.loginForm = this.fb.group({
      username: [this.auth.user?.name, [Validators.required]],
      oldPassword: ['', Validators.required],
      newPassword: ['', Validators.required],
    });
  }

  onSubmit() {
    const username = this.loginForm.get('username')?.value;
    const oldPassword = this.loginForm.get('oldPassword')?.value;
    const newPassword = this.loginForm.get('newPassword')?.value;
    this.auth.changePassword(username, oldPassword, newPassword).subscribe({
      next: (res) => {
        if (res.responseStatus === 1) {
          this.router.navigate(['/login']);
          this.toastr.success(res.message);
        } else {
          this.toastr.warning(res.message, 'Warning');
        }
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
}
