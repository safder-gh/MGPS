import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Trend } from '../dashboard.models';

@Component({
  selector: 'app-dashboard-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-summary.component.html',
  styleUrl: './dashboard-summary.component.css',
})
export class DashboardSummaryComponent {
  @Input() todayTransactionsCount = 0;
  @Input() todayTransactionsTrend: Trend = { value: 0, change: 0, changePercent: 0, isPositive: true };

  @Input() todayAmount = 0;
  @Input() todayAmountTrend: Trend = { value: 0, change: 0, changePercent: 0, isPositive: true };

  @Input() activeCustomers = 0;

  formatNumber(num: number): string {
    return new Intl.NumberFormat('en-PK').format(num);
  }

  getTrendClass(trend: Trend): string {
    if (trend.changePercent > 30 && !trend.isPositive) return 'text-danger';
    return trend.isPositive ? 'text-success' : 'text-warning';
  }

  getTrendIcon(trend: Trend): string {
    return trend.isPositive ? 'bi-arrow-up' : 'bi-arrow-down';
  }
}
