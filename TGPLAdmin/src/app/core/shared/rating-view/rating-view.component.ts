import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-rating-view',
  templateUrl: './rating-view.component.html',
  styleUrls: ['./rating-view.component.css'],
  imports: [CommonModule],
})
export class RatingViewComponent implements OnInit {
  @Input() rating: number = 0;
  @Input() max: number = 5;

  stars: number[] = [];

  ngOnInit() {
    this.stars = Array(this.max).fill(0);
  }
}
