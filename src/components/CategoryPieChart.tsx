/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { CategoryDistribution } from '../types';
import { Zap, Car, Trash2, Soup, Info } from 'lucide-react';

interface CategoryPieChartProps {
  data: CategoryDistribution[];
  highContrast: boolean;
}

export default function CategoryPieChart({ data, highContrast }: CategoryPieChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Return appropriate icons for categories
  const getCategoryIcon = (name: string) => {
    switch (name.toLowerCase()) {
      case 'energy': return <Zap className="w-4 h-4 text-blue-500" />;
      case 'transport': return <Car className="w-4 h-4 text-amber-500" />;
      case 'waste': return <Trash2 className="w-4 h-4 text-emerald-500" />;
      case 'food': return <Soup className="w-4 h-4 text-red-500" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  // Render tooltip inside high contrast container
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const dataItem = payload[0].payload;
      return (
        <div 
          className={`chart-tooltip-shadow p-3 rounded-lg border text-xs ${
            highContrast 
              ? 'bg-black text-white border-white border-2' 
              : 'bg-white text-slate-800 border-slate-100'
          }`}
          role="tooltip"
          aria-live="polite"
        >
          <p className="font-bold text-slate-900 dark:text-white mb-0.5">{dataItem.name}</p>
          <p className="font-semibold text-green-600">
            {dataItem.value.toLocaleString()} kg CO2e ({dataItem.percentage}%)
          </p>
          <p className="text-[10px] mt-1 text-slate-400 dark:text-slate-300 max-w-[180px]">
            {dataItem.description}
          </p>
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
      aria-labelledby="category-chart-title"
    >
      <div>
        <h2 id="category-chart-title" className="text-lg font-bold text-slate-900 dark:text-white">
          Footprint Distribution
        </h2>
        <p className="text-xs text-slate-400 dark:text-slate-300 mt-1">
          Proportional impact of core consumption areas on overall greenhouse gases.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mt-4 flex-grow">
        {/* Donut Chart */}
        <div className="w-44 h-44 relative flex-shrink-0" role="img" aria-label="Donut chart showing emissions by category: Energy is 54.1%, Transport is 40.3%, Waste is 11.1%, Food is 25.9%">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<CustomTooltip />} />
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={75}
                paddingAngle={4}
                dataKey="value"
                onMouseEnter={(_, idx) => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={highContrast ? '#FFFFFF' : entry.color}
                    stroke={highContrast ? '#000000' : '#FFFFFF'}
                    strokeWidth={hoveredIndex === index ? 3 : 1}
                    style={{
                      opacity: hoveredIndex === null || hoveredIndex === index ? 1 : 0.6,
                      cursor: 'pointer',
                      transition: 'stroke-width 0.15s ease, opacity 0.15s ease'
                    }}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          
          {/* Central Summary Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Primary</span>
            <span className={`text-sm font-extrabold ${highContrast ? 'text-white' : 'text-blue-600'}`}>
              Energy
            </span>
            <span className="text-[10px] font-semibold text-slate-400">54.1%</span>
          </div>
        </div>

        {/* Legend List */}
        <div className="flex-grow space-y-3 w-full">
          {data.map((category, index) => {
            const isHovered = hoveredIndex === index;
            return (
              <div
                key={category.name}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className={`p-2 rounded-xl transition-all border duration-150 flex items-start gap-2.5 ${
                  isHovered 
                    ? highContrast 
                      ? 'bg-white text-black border-white' 
                      : 'bg-slate-50 border-slate-200 shadow-xs scale-[1.02]'
                    : 'bg-transparent border-transparent'
                }`}
                role="listitem"
              >
                <div 
                  className={`p-1.5 rounded-lg border flex-shrink-0 ${
                    highContrast ? 'bg-black border-white text-white' : 'bg-slate-100/50'
                  }`}
                  aria-hidden="true"
                >
                  {getCategoryIcon(category.name)}
                </div>
                <div className="min-w-0 flex-grow">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 dark:text-inherit">
                      {category.name}
                    </span>
                    <span className={`text-xs font-semibold ${highContrast ? 'text-inherit' : 'text-slate-500'}`}>
                      {category.value.toLocaleString()} kg ({category.percentage}%)
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 dark:text-slate-300 mt-0.5 truncate">
                    {category.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}
