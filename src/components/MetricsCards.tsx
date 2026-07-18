/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Flame, Target, ShieldCheck, HelpCircle, Activity, Award } from 'lucide-react';
import { SummaryData } from '../types';

interface MetricsCardsProps {
  summary: SummaryData;
  highContrast: boolean;
}

export default function MetricsCards({ summary, highContrast }: MetricsCardsProps) {
  const targetPercent = (summary.netEmissions / summary.targetEmissions) * 100;
  
  const cards = [
    {
      id: "card-gross",
      title: "Gross Emissions",
      value: `${summary.totalEmissions.toLocaleString()} kg`,
      unit: "CO2e",
      subtitle: `Target limit: ${summary.targetEmissions.toLocaleString()} kg`,
      icon: Flame,
      color: highContrast ? "text-white" : "text-amber-500",
      bgColor: highContrast ? "bg-black border-white" : "bg-amber-50/50 border-amber-100",
      ariaLabel: `Gross Emissions is ${summary.totalEmissions} kg CO2e. Target limit is ${summary.targetEmissions} kg.`
    },
    {
      id: "card-offsets",
      title: "Carbon Offsets",
      value: `${summary.totalOffsets.toLocaleString()} kg`,
      unit: "CO2e",
      subtitle: "Verified tree-planting & green credits",
      icon: ShieldCheck,
      color: highContrast ? "text-white" : "text-emerald-500",
      bgColor: highContrast ? "bg-black border-white" : "bg-emerald-50/50 border-emerald-100",
      ariaLabel: `Total verified carbon offsets is ${summary.totalOffsets} kg CO2e.`
    },
    {
      id: "card-net",
      title: "Net Footprint",
      value: `${summary.netEmissions.toLocaleString()} kg`,
      unit: "CO2e",
      subtitle: `${targetPercent.toFixed(1)}% of maximum target used`,
      icon: Target,
      color: highContrast ? "text-white" : "text-blue-500",
      bgColor: highContrast ? "bg-black border-white" : "bg-blue-50/50 border-blue-100",
      progress: targetPercent,
      ariaLabel: `Net carbon footprint is ${summary.netEmissions} kg CO2e. This represents ${targetPercent.toFixed(1)}% of your target limit.`
    },
    {
      id: "card-streak",
      title: "Eco Streak",
      value: `${summary.streakDays} Days`,
      unit: "Active",
      subtitle: `${summary.greenEnergyPercentage}% average renewable energy use`,
      icon: Award,
      color: highContrast ? "text-white" : "text-green-600",
      bgColor: highContrast ? "bg-black border-white" : "bg-green-50/50 border-green-100",
      ariaLabel: `Current eco streak is ${summary.streakDays} days. Average renewable energy is ${summary.greenEnergyPercentage}%.`
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" role="region" aria-label="Key Performance Indicators">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            id={card.id}
            className={`rounded-3xl p-6 border transition-all duration-200 ${
              highContrast 
                ? 'bg-black text-white border-white border-2' 
                : card.id === 'card-net'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100/50 hover:shadow-indigo-200/60'
                  : 'bg-white text-slate-800 border-slate-200 shadow-xs hover:shadow-md'
            }`}
            aria-label={card.ariaLabel}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className={`text-xs font-bold tracking-wider uppercase ${
                  highContrast 
                    ? 'text-white' 
                    : card.id === 'card-net'
                      ? 'text-indigo-200'
                      : 'text-slate-400 dark:text-slate-300'
                }`}>
                  {card.title}
                </p>
                <div className="mt-2.5 flex items-baseline gap-1">
                  <span className={`text-3xl font-extrabold tracking-tight ${
                    highContrast 
                      ? 'text-white' 
                      : card.id === 'card-net'
                        ? 'text-white'
                        : 'text-slate-900'
                  }`}>
                    {card.value.split(' ')[0]}
                  </span>
                  <span className={`text-sm font-semibold ${
                    highContrast 
                      ? 'text-white' 
                      : card.id === 'card-net'
                        ? 'text-indigo-100/90'
                        : 'text-slate-500'
                  }`}>
                    {card.value.split(' ')[1]} {card.unit}
                  </span>
                </div>
              </div>
              <div 
                className={`p-2.5 rounded-2xl border ${
                  card.id === 'card-net' && !highContrast
                    ? 'bg-indigo-500/30 border-indigo-400/30 text-white'
                    : card.bgColor
                }`} 
                aria-hidden="true"
              >
                <Icon className={`w-5 h-5 ${
                  card.id === 'card-net' && !highContrast ? 'text-white' : card.color
                }`} />
              </div>
            </div>

            <div className={`mt-4 pt-4 border-t ${
              card.id === 'card-net' && !highContrast
                ? 'border-indigo-500/40'
                : 'border-slate-100 dark:border-slate-800'
            }`}>
              <p className={`text-xs ${
                highContrast 
                  ? 'text-white' 
                  : card.id === 'card-net'
                    ? 'text-indigo-100'
                    : 'text-slate-500 dark:text-slate-400'
              } flex items-center gap-1.5`}>
                <Activity className={`w-3.5 h-3.5 inline ${
                  card.id === 'card-net' && !highContrast ? 'text-indigo-200' : 'text-slate-400'
                }`} />
                {card.subtitle}
              </p>
              
              {/* Dynamic progress bar for Net Footprint */}
              {card.progress !== undefined && (
                <div className={`mt-2.5 w-full rounded-full h-1.5 overflow-hidden ${
                  card.id === 'card-net' && !highContrast ? 'bg-indigo-700/65' : 'bg-slate-100'
                }`}>
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      highContrast 
                        ? 'bg-white' 
                        : card.id === 'card-net'
                          ? 'bg-white'
                          : card.progress > 90 
                            ? 'bg-red-500' 
                            : card.progress > 70 
                              ? 'bg-amber-500' 
                              : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(card.progress, 100)}%` }}
                    role="progressbar"
                    aria-valuenow={Math.round(card.progress)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Progress towards carbon target threshold"
                  />
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
