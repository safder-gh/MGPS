import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { LoadingService } from '../../core/shared/services/loading.service';
import { Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FooterComponent } from '../../layout/main-layout/footer/footer.component';
import { HeaderComponent } from '../../layout/main-layout/header/header.component';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-master',
  standalone: true,
  imports: [FooterComponent, HeaderComponent, CommonModule, RouterOutlet],
  templateUrl: './master.component.html',
  styleUrls: ['./master.component.css'],
})
export class MasterComponent implements OnInit {
  isLoading$: Observable<boolean> | undefined;
  showLayout: boolean = false;
  route: any;

  constructor(private loadingService: LoadingService, private router: Router) {}

  ngOnInit(): void {
    this.isLoading$ = this.loadingService.loading$;

    // Listen to route changes
    // this.router.events
    //   .pipe(filter(event => event instanceof NavigationEnd))
    //   .subscribe((event: any) => {
    //     const url = event.urlAfterRedirects;
    //     this.showLayout = this.shouldShowLayout(url);
    //   });

    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => {
        if (this.route) {
          let child = this.route.firstChild;
          if (child) {
            while (child?.firstChild) child = child.firstChild;
            this.showLayout = child?.snapshot.data['layout'] ?? true;
          }
        }
      });
  }

  private shouldShowLayout(url: string): boolean {
    // Only show header/card/footer for StaticPageComponent
    const excludedRoutes = [
      '/login',
      '/forgetpassword',
      '/unauthorized',
      '/page-not-found',
    ];
    return !excludedRoutes.includes(url) && url !== '/';
  }
}
