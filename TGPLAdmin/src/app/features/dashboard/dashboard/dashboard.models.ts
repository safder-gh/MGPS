/** Shared dashboard types used by dashboard and its child components. */

export interface Trend {
  value: number;
  change: number;
  changePercent: number;
  isPositive: boolean;
}

export interface TopEntity {
  name: string;
  value: number;
  label: string;
  trend?: Trend;
}

export interface DashboardTransaction {
  transactionID?: number | string;
  transactionDate: string;
  totalAmount: number;
  newTotalAmount?: number;
  cardNumber?: string;
  embossline?: string;
  embossLine?: string;
  customerName?: string;
  merchantName1?: string;
  productName?: string;
  quantity?: number;
  postBalanceAmount?: number;
  transactionType?: string;
  discountAmount?: number;
  discount?: number;
  earnedPoints?: number;
}

export interface ChartSlice {
  label: string;
  value: number;
  color: string;
  percent?: number;
}

export interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical';
  message: string;
  failureRate: number;
}
