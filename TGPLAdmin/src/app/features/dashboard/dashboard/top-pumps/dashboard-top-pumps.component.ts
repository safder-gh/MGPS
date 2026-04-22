import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TopEntity, Trend } from '../dashboard.models';

@Component({
  selector: 'app-dashboard-top-pumps',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-top-pumps.component.html',
  styleUrl: './dashboard-top-pumps.component.css',
})
export class DashboardTopPumpsComponent {
  @Input() topPumps: TopEntity[] = [];

  getTrendClass(trend: Trend): string {
    if (trend.changePercent > 30 && !trend.isPositive) return 'text-danger';
    return trend.isPositive ? 'text-success' : 'text-warning';
  }

  getTrendIcon(trend: Trend): string {
    return trend.isPositive ? 'bi-arrow-up' : 'bi-arrow-down';
  }
}
