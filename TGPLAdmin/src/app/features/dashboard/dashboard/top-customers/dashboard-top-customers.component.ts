import { Component, Input, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TopEntity, Trend, ChartSlice } from '../dashboard.models';

const CHART_COLORS = ['#1c84c6', '#1ab394', '#f8ac59', '#ed5565', '#23c6c8', '#6c757d'];

@Component({
  selector: 'app-dashboard-top-customers',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-top-customers.component.html',
  styleUrl: './dashboard-top-customers.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardTopCustomersComponent {
  @Input() topCustomers: TopEntity[] = [];

  showChart = false;

  constructor(private cdr: ChangeDetectorRef) {}

  getTrendClass(trend: Trend): string {
    if (trend.changePercent > 30 && !trend.isPositive) return 'text-danger';
    return trend.isPositive ? 'text-success' : 'text-warning';
  }

  getTrendIcon(trend: Trend): string {
    return trend.isPositive ? 'bi-arrow-up' : 'bi-arrow-down';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  getPieSlices(): ChartSlice[] {
    const maxSlices = 5;
    const total = this.topCustomers.reduce((s, c) => s + c.value, 0);
    if (total === 0) return [];
    const sorted = [...this.topCustomers].sort((a, b) => b.value - a.value);
    const main = sorted.slice(0, maxSlices);
    const rest = sorted.slice(maxSlices);
    const othersSum = rest.reduce((s, c) => s + c.value, 0);
    const slices: ChartSlice[] = main.map((c, i) => ({
      label: c.name,
      value: c.value,
      color: CHART_COLORS[i % CHART_COLORS.length],
      percent: total > 0 ? (c.value / total) * 100 : 0,
    }));
    if (othersSum > 0) {
      slices.push({
        label: 'Others',
        value: othersSum,
        color: '#adb5bd',
        percent: (othersSum / total) * 100,
      });
    }
    return slices;
  }

  getPieConic(): string {
    const slices = this.getPieSlices();
    if (slices.length === 0) return '#e9ecef 0% 100%';
    let acc = 0;
    return slices
      .map((s) => {
        const start = acc;
        acc += s.percent ?? 0;
        return `${s.color} ${start}% ${acc}%`;
      })
      .join(', ');
  }

  toggleChart(): void {
    this.showChart = !this.showChart;
    this.cdr.markForCheck();
  }
}
