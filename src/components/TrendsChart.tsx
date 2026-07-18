/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ReferenceLine 
} from 'recharts';
import { MonthlyTrend } from '../types';
import { Eye, EyeOff, Info } from 'lucide-react';

interface TrendsChartProps {
  data: MonthlyTrend[];
  highContrast: boolean;
}

export default function TrendsChart({ data, highContrast }: TrendsChartProps) {
  // Toggle states for isolating series
  const [activeSeries, setActiveSeries] = useState({
    energy: true,
    transport: true,
    waste: true,
    food: true,
  });

  const toggleSeries = (key: keyof typeof activeSeries) => {
    setActiveSeries(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const getSeriesColor = (key: keyof typeof activeSeries) => {
    if (highContrast) return '#FFFFFF';
    switch (key) {
      case 'energy': return '#3B82F6'; // Blue
      case 'transport': return '#F59E0B'; // Amber
      case 'waste': return '#10B981'; // Green
      case 'food': return '#EF4444'; // Red
      default: return '#64748B';
    }
  };

  // Custom accessibility-compliant tooltips
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const total = payload.reduce((sum: number, item: any) => sum + (item.value || 0), 0);
      const isOverCap = total > 400;

      return (
        <div 
          className={`chart-tooltip-shadow p-3.5 rounded-xl border text-xs transition-colors duration-200 ${
            highContrast 
              ? 'bg-black text-white border-white border-2' 
              : 'bg-white text-slate-800 border-slate-100'
          }`}
          role="tooltip"
          aria-live="polite"
        >
          <p className="font-bold text-sm text-slate-950 dark:text-inherit mb-1.5">{label}</p>
          <div className="space-y-1">
            {payload.map((pld: any) => (
              <div key={pld.name} className="flex items-center justify-between gap-6">
                <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-300">
                  <span 
                    className="w-2.5 h-2.5 rounded-full inline-block" 
                    style={{ backgroundColor: pld.color }}
                  />
                  {pld.name}:
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {pld.value.toFixed(1)} kg
                </span>
              </div>
            ))}
            <div className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between font-bold">
              <span className="text-slate-700 dark:text-slate-200">Total emissions:</span>
              <span className={isOverCap ? 'text-red-500' : 'text-green-600'}>
                {total.toFixed(1)} kg
              </span>
            </div>
          </div>
          {isOverCap && (
            <div className="mt-2 text-[10px] bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400 p-1.5 rounded flex items-center gap-1 font-medium">
              <Info className="w-3 h-3 flex-shrink-0" />
              <span>Exceeded monthly threshold cap of 400 kg.</span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <article 
      className={`rounded-3xl p-6 border transition-colors duration-200 h-full flex flex-col ${
        highContrast 
          ? 'bg-black text-white border-white border-2' 
          : 'bg-white text-slate-800 border-slate-200 shadow-xs'
      }`}
      aria-labelledby="trends-chart-title"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h2 id="trends-chart-title" className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            Emissions Trend over Time
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-300 mt-1">
            Monthly carbon emissions breakdown. Target threshold set to maximum 400kg CO2e monthly.
          </p>
        </div>

        {/* Legend Filter Badges */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Toggle chart categories">
          {(['energy', 'transport', 'waste', 'food'] as const).map((key) => (
            <button
              key={key}
              onClick={() => toggleSeries(key)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                activeSeries[key]
                  ? highContrast
                    ? 'bg-white text-black border-white'
                    : `bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100`
                  : 'bg-transparent border-dashed text-slate-400 border-slate-300 line-through'
              }`}
              style={{
                borderLeftWidth: activeSeries[key] && !highContrast ? '4px' : undefined,
                borderLeftColor: activeSeries[key] && !highContrast ? getSeriesColor(key) : undefined
              }}
              aria-pressed={activeSeries[key]}
              aria-label={`Toggle ${key} category visibility`}
            >
              {activeSeries[key] ? (
                <Eye className="w-3 h-3" />
              ) : (
                <EyeOff className="w-3 h-3 text-slate-300" />
              )}
              <span className="capitalize">{key}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recharts Container */}
      <div className="w-full h-80 min-h-[300px] mt-2 relative flex-grow">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
            aria-label="Bar chart showing monthly emissions trends for energy, transport, waste, and food categories."
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={highContrast ? '#555555' : '#E2E8F0'} />
            <XAxis 
              dataKey="month" 
              tick={{ fill: highContrast ? '#FFFFFF' : '#64748B', fontSize: 11 }}
              axisLine={{ stroke: highContrast ? '#FFFFFF' : '#CBD5E1' }}
              tickLine={false}
            />
            <YAxis 
              tick={{ fill: highContrast ? '#FFFFFF' : '#64748B', fontSize: 11 }}
              axisLine={{ stroke: highContrast ? '#FFFFFF' : '#CBD5E1' }}
              tickLine={false}
              unit="kg"
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: highContrast ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.02)' }} />
            
            {/* Dynamic rendering based on visible states */}
            {activeSeries.energy && (
              <Bar dataKey="energy" name="Energy" fill={getSeriesColor('energy')} stackId="emissions" radius={[0, 0, 0, 0]} />
            )}
            {activeSeries.transport && (
              <Bar dataKey="transport" name="Transport" fill={getSeriesColor('transport')} stackId="emissions" radius={[0, 0, 0, 0]} />
            )}
            {activeSeries.waste && (
              <Bar dataKey="waste" name="Waste" fill={getSeriesColor('waste')} stackId="emissions" radius={[0, 0, 0, 0]} />
            )}
            {activeSeries.food && (
              <Bar dataKey="food" name="Food" fill={getSeriesColor('food')} stackId="emissions" radius={[4, 4, 0, 0]} />
            )}

            {/* Threshold line representing targets */}
            <ReferenceLine 
              y={400} 
              stroke={highContrast ? '#FFFFFF' : '#EF4444'} 
              strokeDasharray="4 4" 
              strokeWidth={2}
              label={{ 
                value: 'Target Threshold (400 kg)', 
                position: 'top', 
                fill: highContrast ? '#FFFFFF' : '#EF4444',
                fontSize: 10,
                fontWeight: 'semibold'
              }} 
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex items-center justify-end text-[10px] text-slate-400 dark:text-slate-300 gap-1" aria-hidden="true">
        <Info className="w-3 h-3 text-slate-400" />
        <span>Tip: Hover or tap bars to see exact emission breakdown. Use filters to isolate.</span>
      </div>
    </article>
  );
}
