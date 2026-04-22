import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { RouterLink } from '@angular/router';
import { BranchSelectorComponent } from '../../../core/shared/branch-selector/branch-selector.component';

@Component({
  selector: 'app-header',
  imports: [RouterLink, BranchSelectorComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  auth: AuthService = inject(AuthService);
  UserName?: string = this.auth.user?.userFriendlyName;
}
