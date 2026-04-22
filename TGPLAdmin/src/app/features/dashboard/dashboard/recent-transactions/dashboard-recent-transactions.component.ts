import { Component, Input, ViewChild, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { DashboardTransaction, SystemHealth, ChartSlice } from '../dashboard.models';

const CHART_COLORS = ['#1c84c6', '#1ab394', '#f8ac59', '#ed5565', '#23c6c8', '#6c757d'];

@Component({
  selector: 'app-dashboard-recent-transactions',
  standalone: true,
  imports: [CommonModule, NgbModalModule],
  templateUrl: './dashboard-recent-transactions.component.html',
  styleUrl: './dashboard-recent-transactions.component.css',
})
export class DashboardRecentTransactionsComponent {
  @ViewChild('chartsModal') chartsModal!: TemplateRef<unknown>;

  @Input() recentTransactions: DashboardTransaction[] = [];
  @Input() isLoading = false;
  @Input() systemHealth: SystemHealth = { status: 'healthy', message: 'System Healthy', failureRate: 0 };

  constructor(private modalService: NgbModal) {}

  getSystemHealthClass(): string {
    switch (this.systemHealth.status) {
      case 'healthy':
        return 'system-healthy';
      case 'warning':
        return 'system-warning';
      case 'critical':
        return 'system-critical';
      default:
        return 'system-healthy';
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    try {
      let date: Date;
      if (dateString.includes('-') && dateString.match(/^\d{2}-\d{2}-\d{4}/)) {
        const parts = dateString.split(' ');
        const datePart = parts[0].split('-');
        const timePart = parts[1] || '00:00';
        const [day, month, year] = datePart;
        const [hours, minutes] = timePart.split(':');
        date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), parseInt(hours), parseInt(minutes));
      } else {
        date = new Date(dateString);
      }
      if (isNaN(date.getTime())) return dateString;
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return dateString;
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  getByProduct(): ChartSlice[] {
    const map = new Map<string, number>();
    for (const t of this.recentTransactions) {
      const key = (t.productName || 'Unknown').trim() || 'Unknown';
      const amt = (t.newTotalAmount ?? t.totalAmount) || 0;
      map.set(key, (map.get(key) ?? 0) + amt);
    }
    return this.toChartSlices(map, 5);
  }

  getByCustomer(): ChartSlice[] {
    const map = new Map<string, number>();
    for (const t of this.recentTransactions) {
      const key = (t.customerName || 'Unknown').trim() || 'Unknown';
      const amt = (t.newTotalAmount ?? t.totalAmount) || 0;
      map.set(key, (map.get(key) ?? 0) + amt);
    }
    return this.toChartSlices(map, 5);
  }

  getByType(): ChartSlice[] {
    const map = new Map<string, number>();
    for (const t of this.recentTransactions) {
      const key = (t.transactionType || 'Unknown').trim() || 'Unknown';
      const amt = (t.newTotalAmount ?? t.totalAmount) || 0;
      map.set(key, (map.get(key) ?? 0) + amt);
    }
    return this.toChartSlices(map, 6);
  }

  getOverTime(): ChartSlice[] {
    const map = new Map<string, number>();
    for (const t of this.recentTransactions) {
      const d = t.transactionDate ? new Date(t.transactionDate) : new Date();
      const key = isNaN(d.getTime()) ? 'Unknown' : d.toISOString().slice(0, 10);
      const amt = (t.newTotalAmount ?? t.totalAmount) || 0;
      map.set(key, (map.get(key) ?? 0) + amt);
    }
    const entries = [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
    const total = entries.reduce((s, [, v]) => s + v, 0);
    return entries.map(([label, value], i) => ({
      label,
      value,
      color: CHART_COLORS[i % CHART_COLORS.length],
      percent: total > 0 ? (value / total) * 100 : 0,
    }));
  }

  private toChartSlices(map: Map<string, number>, topN: number): ChartSlice[] {
    const entries = [...map.entries()].sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((s, [, v]) => s + v, 0);
    if (total === 0) return [];
    const main = entries.slice(0, topN);
    const rest = entries.slice(topN);
    const othersSum = rest.reduce((s, [, v]) => s + v, 0);
    const slices: ChartSlice[] = main.map(([label, value], i) => ({
      label,
      value,
      color: CHART_COLORS[i % CHART_COLORS.length],
      percent: (value / total) * 100,
    }));
    if (othersSum > 0) {
      slices.push({ label: 'Others', value: othersSum, color: '#adb5bd', percent: (othersSum / total) * 100 });
    }
    return slices;
  }

  getConicFromSlices(slices: ChartSlice[]): string {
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

  openChartsModal(): void {
    this.modalService.open(this.chartsModal, {
      size: 'xl',
      scrollable: true,
      windowClass: 'dashboard-charts-modal',
    });
  }
}
