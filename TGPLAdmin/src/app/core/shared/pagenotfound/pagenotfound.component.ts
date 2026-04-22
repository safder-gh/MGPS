import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-pagenotfound',
  imports: [],
  templateUrl: './pagenotfound.component.html',
  styleUrl: './pagenotfound.component.css',
})
export class PagenotfoundComponent {
  constructor(private router: Router) {}
  currentYear = new Date().getFullYear();

  Navigate() {
    this.router.navigate(['/dashboard']);
  }
}
