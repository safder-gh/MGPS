import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { SideMenuComponent } from '../side-menu/side-menu.component';
import { FooterComponent } from '../footer/footer.component';
import { SpinnerComponent } from '../../../core/shared/spinner/spinner.component';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../../../core/shared/services/loading.service';
import { Observable } from 'rxjs';
@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    HeaderComponent,
    SideMenuComponent,
    FooterComponent,
    SpinnerComponent,
  ],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css',
})
export class MainLayoutComponent implements OnInit {
  isLoading$: Observable<boolean> | undefined;

  constructor(private loadingService: LoadingService) {}
  ngOnInit(): void {
    this.isLoading$ = this.loadingService.loading$;
  }
}
