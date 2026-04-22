import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GenericPageComponent } from '../../core/shared/generic-page/generic-page.component';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-static-page',
  imports: [GenericPageComponent],
  templateUrl: './static-page.component.html',
  styleUrl: './static-page.component.css',
})
export class StaticPageComponent {
  slug: string = '';
  mapUrl!: SafeResourceUrl;

  constructor(
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    // Get slug from route
     this.route.paramMap.subscribe(params => {
    this.slug = params.get('slug') || '';
  });

}
}
