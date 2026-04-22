import { Component, OnInit } from '@angular/core';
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
import { CurrentUser } from '../../../core/models/CurrentUser';
import { HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { SpinnerComponent } from '../../../core/shared/spinner/spinner.component';
import { Observable } from 'rxjs';
import { LoadingService } from '../../../core/shared/services/loading.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, SpinnerComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  imageUrl: string = environment.mainImage;
  isLoading$: Observable<boolean> | undefined;
  constructor(
    private auth: AuthService,
    private fb: FormBuilder,
    private router: Router,
    private toastr: ToastrService,
    private loadingService: LoadingService,
  ) {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', Validators.required],
    });
  }
  ngOnInit(): void {
    this.isLoading$ = this.loadingService.loading$;
    this.auth.clearUser();
  }

  onSubmit() {
    const username = this.loginForm.get('username')?.value;
    const password = this.loginForm.get('password')?.value;
    this.auth.login(username, password).subscribe({
      next: (res) => {
        if (res.responseStatus === 1 && res.data) {
          const currentUser: CurrentUser = res.data;
          const user = currentUser.user;
          this.auth.setToken(currentUser.token, currentUser.refreshToken);
          this.auth.setUser(currentUser);
          if (user.needToPasswordChange) {
            this.router.navigate(['/passwordchange']);
            return;
          }
          this.router.navigate(['/dashboard']);
          this.toastr.success(
            'Welcome back, ' + currentUser.displayName,
            'Success',
          );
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
