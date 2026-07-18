/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SummaryData {
  reportingPeriod: string;
  totalEmissions: number;
  targetEmissions: number;
  totalOffsets: number;
  netEmissions: number;
  streakDays: number;
  greenEnergyPercentage: number;
}

export interface MonthlyTrend {
  month: string;
  energy: number;
  transport: number;
  waste: number;
  food: number;
  target: number;
}

export interface CategoryDistribution {
  name: string;
  value: number;
  percentage: number;
  color: string;
  description: string;
}

export interface ActivityLog {
  id: string;
  date: string;
  activity: string;
  category: 'Energy' | 'Transport' | 'Waste' | 'Food' | string;
  impact: 'High' | 'Medium' | 'Low' | string;
  emissions: number;
  offset: number;
  notes: string;
}

export interface DashboardData {
  summary: SummaryData;
  monthlyTrends: MonthlyTrend[];
  categoryDistribution: CategoryDistribution[];
  activityLogs: ActivityLog[];
}
