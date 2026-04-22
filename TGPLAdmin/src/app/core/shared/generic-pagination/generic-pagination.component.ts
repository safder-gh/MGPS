import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface PageChangeEvent {
  pageNumber: number;
  pageSize: number;
}

@Component({
  selector: 'app-generic-pagination',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './generic-pagination.component.html',
  styleUrl: './generic-pagination.component.css',
})
export class GenericPaginationComponent {
  @Input() currentPage = 1;
  @Input() pageSize = 10;
  @Input() totalCount = 0;
  @Input() pageSizeOptions: number[] = [5, 10, 25, 50];

  @Output() pageChange = new EventEmitter<PageChangeEvent>();

  get totalPages(): number {
    if (this.pageSize <= 0) return 0;
    return Math.ceil(this.totalCount / this.pageSize) || 1;
  }

  get startItem(): number {
    if (this.totalCount === 0) return 0;
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  get endItem(): number {
    const end = this.currentPage * this.pageSize;
    return Math.min(end, this.totalCount);
  }

  get isFirstPage(): boolean {
    return this.currentPage <= 1;
  }

  get isLastPage(): boolean {
    return this.currentPage >= this.totalPages;
  }

  /** Page numbers to show in the pagination bar (e.g. [1, 2, 3] or [1, ..., 4, 5, 6, ..., 10]). */
  get visiblePageNumbers(): number[] {
    const total = this.totalPages;
    if (total <= 0) return [];
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const cur = this.currentPage;
    const delta = 2;
    let start = Math.max(1, cur - delta);
    let end = Math.min(total, cur + delta);
    if (end - start < 4) {
      if (start === 1) end = Math.min(total, start + 4);
      else end = Math.min(total, cur + (4 - (cur - start)));
      start = Math.max(1, end - 4);
    }
    const pages: number[] = [];
    for (let p = start; p <= end; p++) pages.push(p);
    return pages;
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.emit(page, this.pageSize);
  }

  goToFirst(): void {
    if (this.isFirstPage) return;
    this.emit(1, this.pageSize);
  }

  goToPrevious(): void {
    if (this.isFirstPage) return;
    this.emit(this.currentPage - 1, this.pageSize);
  }

  goToNext(): void {
    if (this.isLastPage) return;
    this.emit(this.currentPage + 1, this.pageSize);
  }

  goToLast(): void {
    if (this.isLastPage) return;
    this.emit(this.totalPages, this.pageSize);
  }

  onPageSizeChange(newPageSize: number): void {
    this.emit(1, newPageSize);
  }

  private emit(pageNumber: number, pageSize: number): void {
    this.pageChange.emit({ pageNumber, pageSize });
  }
}
