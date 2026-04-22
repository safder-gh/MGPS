import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { DomSanitizer, SafeHtml, SafeResourceUrl, Title } from '@angular/platform-browser';
import { StaticContent } from '../../../features/StaticContent/StaticContent.model';
import { CommonModule } from '@angular/common';
import { StaticContentTyp } from '../../../features/StaticContent/static-content-types.enum';
import { StaticContentsService } from '../../../features/StaticContent/StaticContents.service';
import { ToastrService } from 'ngx-toastr';
import { routes } from '../../../app.routes';
import { Router } from '@angular/router';

@Component({
  selector: 'app-generic-page',
  imports: [CommonModule],
  templateUrl: './generic-page.component.html',
  styleUrl: './generic-page.component.css',
})
export class GenericPageComponent implements OnInit, OnChanges {
  @Input() slug!: string;
  content!: StaticContent;

  safeHtml: SafeHtml | null = null;
  pdfSrc: string | null = null;
  imgSrc: string | null = null;
  loading = false;
  error: string | null = null;
  mapUrl!: SafeResourceUrl;  // iframe URL
showMap: boolean = false;

  constructor(
    private sanitizer: DomSanitizer,
    private http: HttpClient,
    private apiService: StaticContentsService,
    private toastr: ToastrService,
    private router: Router,
    private titleService: Title
  ) {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['slug']) {
      this.loadData();
    }
  }
  ngOnInit(): void {
    this.loadData();
  }
  loadData() {
  this.loading = true;
  this.apiService.getByPage(this.slug).subscribe({
    next: (res) => {
      this.loading = false;

      if (res.data) {
        this.content = res.data;
        this.setTitle(this.content.title);
        this.setContentType();

        if (this.slug === 'location') {
          this.showMap = true;
          this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
            'https://www.google.com/maps?q=6+KM+Main+Ferozepur+Road+Kasur+Pakistan&output=embed'
          );
        } else {
          this.showMap = false;
        }
      } else {
        this.router.navigateByUrl('/page-not-found');
      }
    },
    error: (err: HttpErrorResponse) => {
      this.loading = false;
      this.toastr.error(err.message, 'Error');
    },
  });
}

  private setContentType() {
    switch (this.content.type) {
      case StaticContentTyp.InlineHtml:
        this.safeHtml = this.sanitizer.bypassSecurityTrustHtml(
          this.content.source
        );
        break;

      case StaticContentTyp.Html:
      case StaticContentTyp.File:
        this.loadFromUrl(this.content.source);
        break;

      case StaticContentTyp.Pdf:
        this.pdfSrc = this.sanitizer.bypassSecurityTrustResourceUrl(
          this.content.source
        ) as string;
        break;

      case StaticContentTyp.Image:
        this.imgSrc = this.content.source;
        break;

      default:
        this.error = 'Invalid content type';
    }
  }
  private loadFromUrl(path: string) {
    this.loading = true;
    this.http.get(path, { responseType: 'text' }).subscribe({
      next: (html) => {
        this.safeHtml = this.sanitizer.bypassSecurityTrustHtml(html);
        this.loading = false;
      },
      error: (err) => {
        console.error('Full Error:', err); // Entire error object
        console.error('Status:', err.status); // HTTP Status code
        console.error('Status text:', err.statusText); // Status text
        console.error('API error:', err.error); // Backend response body
        console.error('Message:', err.message); // Angular message
        this.toastr.error(err.message, 'Error');
        this.loading = false;
      },
    });
  }
  setTitle(newTitle: string) {
    const current = this.titleService.getTitle(); // e.g. "My App"
    const updated = `${current} | ${newTitle}`; // "My App | Contact Us"
    this.titleService.setTitle(updated);
  }

  private loadmapData() {
  this.apiService.getByPage(this.slug).subscribe({
    next: (res) => {
      if (res.data) {
        this.content = res.data;
        this.setTitle(this.content.title);

        // Agar page slug 'location' ho to map show karo
        if (this.slug === 'location') {
          this.showMap = true;
          // Optional: API call for dynamic map URL
          this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
            'https://www.google.com/maps?q=6+KM+Main+Ferozepur+Road+Kasur+Pakistan&output=embed'
          );
        } else {
          this.showMap = false;
        }

        this.setContentType();
      } else {
        this.router.navigateByUrl('/page-not-found');
      }
    },
    error: (err) => {
      this.toastr.error(err.message, 'Error');
    },
  });
}
}
