import { Component, OnInit } from '@angular/core';
import { StaticContentsService } from '../../../features/StaticContent/StaticContents.service';
import { StaticContent } from '../../../features/StaticContent/StaticContent.model';
import { ToastrService } from 'ngx-toastr';
import { HttpErrorResponse } from '@angular/common/http';
import { NgbSlide } from '../../../../../node_modules/@ng-bootstrap/ng-bootstrap/carousel/carousel';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-footer',
  imports: [CommonModule, RouterModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent implements OnInit {
  constructor(
    private staticContentService: StaticContentsService,
    private toastr: ToastrService,
  ) {}
  version = environment.version;
  data: StaticContent[] = [];
  ngOnInit(): void {
    this.loadData();
  }
  loadData() {
    this.staticContentService.getAll('StaticContent/valid').subscribe({
      next: (res) => {
        this.data = res.data;
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(err.message, 'Error');
      },
    });
  }
}
