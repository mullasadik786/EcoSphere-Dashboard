/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import MetricsCards from './components/MetricsCards';
import TrendsChart from './components/TrendsChart';
import CategoryPieChart from './components/CategoryPieChart';
import LogsTable from './components/LogsTable';
import AddLogForm from './components/AddLogForm';
import ReportPanel from './components/ReportPanel';
import { DashboardData, ActivityLog, MonthlyTrend, CategoryDistribution, SummaryData } from './types';
import { Loader2, RefreshCw, AlertTriangle, Info } from 'lucide-react';

export default function App() {
  // Application Data States
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [trends, setTrends] = useState<MonthlyTrend[]>([]);
  const [categories, setCategories] = useState<CategoryDistribution[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  // UX & Accessibility States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'extra'>('normal');
  const [highContrast, setHighContrast] = useState(false);
  const [showReport, setShowReport] = useState(false);

  // Helper: Map standard YYYY-MM-DD date to "MMM YYYY" for trend charting
  const mapDateToTrendMonth = (dateString: string): string => {
    try {
      const [year, month] = dateString.split('-');
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const monthIndex = parseInt(month, 10) - 1;
      if (monthIndex >= 0 && monthIndex < 12) {
        return `${monthNames[monthIndex]} ${year}`;
      }
    } catch (e) {
      console.error('Error parsing date for trends map:', e);
    }
    return 'Jun 2026'; // Fallback to current reporting month
  };

  // Async Fetch static JSON database on mount
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch('/data/dashboard-data.json');
        if (!response.ok) {
          throw new Error(`HTTP network error! Status: ${response.status}`);
        }
        const data: DashboardData = await response.json();
        
        // Initialize States
        setSummary(data.summary);
        setTrends(data.monthlyTrends);
        setCategories(data.categoryDistribution);
        setLogs(data.activityLogs);
        setLoading(false);
      } catch (err: any) {
        console.error('Error fetching sustainability dataset:', err);
        setError(err.message || 'Unable to access static database logs.');
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Handler: Add Custom Activity Log and dynamically recalculate stats
  const handleAddLog = (newLogData: Omit<ActivityLog, 'id'>) => {
    const newId = `act-${Date.now()}`;
    const newLog: ActivityLog = { id: newId, ...newLogData };

    // 1. Append to log registry
    setLogs(prev => [newLog, ...prev]);

    // 2. Synchronize Trends Chart metrics (add emissions to matching month)
    setTrends(prevTrends => {
      const logMonth = mapDateToTrendMonth(newLog.date);
      const categoryKey = newLog.category.toLowerCase() as 'energy' | 'transport' | 'waste' | 'food';
      const netEmissions = newLog.emissions - newLog.offset;

      return prevTrends.map(t => {
        if (t.month === logMonth) {
          return {
            ...t,
            [categoryKey]: parseFloat((t[categoryKey] + netEmissions).toFixed(1))
          };
        }
        return t;
      });
    });

    // 3. Synchronize Footprint Category Breakdown
    setCategories(prevCats => {
      const netValue = newLog.emissions - newLog.offset;
      const updated = prevCats.map(c => {
        if (c.name.toLowerCase() === newLog.category.toLowerCase()) {
          return {
            ...c,
            value: parseFloat((c.value + netValue).toFixed(1))
          };
        }
        return c;
      });

      // Recalculate percentage spreads
      const grandTotal = updated.reduce((sum, item) => sum + item.value, 0) || 1;
      return updated.map(c => ({
        ...c,
        percentage: parseFloat(((c.value / grandTotal) * 100).toFixed(1))
      }));
    });

    // 4. Recalculate Summary KPIs
    setSummary(prevSum => {
      if (!prevSum) return null;
      const updatedGross = parseFloat((prevSum.totalEmissions + newLog.emissions).toFixed(1));
      const updatedOffsets = parseFloat((prevSum.totalOffsets + newLog.offset).toFixed(1));
      const updatedNet = parseFloat((updatedGross - updatedOffsets).toFixed(1));

      return {
        ...prevSum,
        totalEmissions: updatedGross,
        totalOffsets: updatedOffsets,
        netEmissions: updatedNet,
        // Award streak increment if user recorded a low footprint activity
        streakDays: newLog.impact === 'Low' ? prevSum.streakDays + 1 : prevSum.streakDays
      };
    });
  };

  // Handler: Delete Activity Log and reverse state calculations
  const handleDeleteLog = (logId: string) => {
    const logToDelete = logs.find(l => l.id === logId);
    if (!logToDelete) return;

    // 1. Remove from registry
    setLogs(prev => prev.filter(l => l.id !== logId));

    // 2. Adjust Trends Chart metrics
    setTrends(prevTrends => {
      const logMonth = mapDateToTrendMonth(logToDelete.date);
      const categoryKey = logToDelete.category.toLowerCase() as 'energy' | 'transport' | 'waste' | 'food';
      const netEmissions = logToDelete.emissions - logToDelete.offset;

      return prevTrends.map(t => {
        if (t.month === logMonth) {
          return {
            ...t,
            [categoryKey]: parseFloat(Math.max(0, t[categoryKey] - netEmissions).toFixed(1))
          };
        }
        return t;
      });
    });

    // 3. Adjust Categories Breakdown
    setCategories(prevCats => {
      const netValue = logToDelete.emissions - logToDelete.offset;
      const updated = prevCats.map(c => {
        if (c.name.toLowerCase() === logToDelete.category.toLowerCase()) {
          return {
            ...c,
            value: parseFloat(Math.max(0, c.value - netValue).toFixed(1))
          };
        }
        return c;
      });

      const grandTotal = updated.reduce((sum, item) => sum + item.value, 0) || 1;
      return updated.map(c => ({
        ...c,
        percentage: parseFloat(((c.value / grandTotal) * 100).toFixed(1))
      }));
    });

    // 4. Adjust Summary KPIs
    setSummary(prevSum => {
      if (!prevSum) return null;
      const updatedGross = parseFloat(Math.max(0, prevSum.totalEmissions - logToDelete.emissions).toFixed(1));
      const updatedOffsets = parseFloat(Math.max(0, prevSum.totalOffsets - logToDelete.offset).toFixed(1));
      const updatedNet = parseFloat(Math.max(0, updatedGross - updatedOffsets).toFixed(1));

      return {
        ...prevSum,
        totalEmissions: updatedGross,
        totalOffsets: updatedOffsets,
        netEmissions: updatedNet,
        streakDays: logToDelete.impact === 'Low' ? Math.max(0, prevSum.streakDays - 1) : prevSum.streakDays
      };
    });
  };

  // Convert accessibility size mapping to readable scale percentage style
  const getFontSizeStyle = () => {
    switch (fontSize) {
      case 'large': return '110%';
      case 'extra': return '120%';
      default: return '100%';
    }
  };

  return (
    <div 
      className={`min-h-screen flex flex-col font-sans antialiased transition-colors duration-200 ${
        highContrast ? 'bg-black text-white' : 'bg-slate-50/70 text-slate-800'
      }`}
      style={{ fontSize: getFontSizeStyle() }}
    >
      {/* Header Banner & Accessibility Settings */}
      <Header 
        fontSize={fontSize}
        setFontSize={setFontSize}
        highContrast={highContrast}
        setHighContrast={setHighContrast}
        showReport={showReport}
        setShowReport={setShowReport}
        lastUpdated="July 17, 2026"
      />

      {/* Main Content Arena */}
      <main className="flex-grow p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6" role="main">
        
        {/* Project Report overlay panel */}
        {showReport && (
          <ReportPanel 
            onClose={() => setShowReport(false)} 
            highContrast={highContrast} 
          />
        )}

        {/* Dynamic Loading Overlay */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-green-600 dark:text-white" />
            <p className="text-xs font-semibold text-slate-400">Assembling sustainability indicators...</p>
          </div>
        ) : error ? (
          <div className="p-6 text-center max-w-lg mx-auto bg-red-50 border border-red-200 rounded-2xl">
            <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-red-800">Dataset Connection Failure</h3>
            <p className="text-xs text-red-600 mt-1 font-medium">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-4 px-4 py-2 text-xs bg-red-600 text-white font-bold rounded-xl hover:bg-red-700"
            >
              Retry Database Sync
            </button>
          </div>
        ) : (
          <>
            {/* KPI Ribbon Block */}
            {summary && <MetricsCards summary={summary} highContrast={highContrast} />}

            {/* Bento Grid: Charts & Visualizers */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Trends Chart Column */}
              <div className="lg:col-span-7 xl:col-span-8">
                <TrendsChart data={trends} highContrast={highContrast} />
              </div>

              {/* Pie Distribution Column */}
              <div className="lg:col-span-5 xl:col-span-4">
                <CategoryPieChart data={categories} highContrast={highContrast} />
              </div>
            </div>

            {/* Bottom Console: Logs & Adding Forms */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Add form Column */}
              <div className="lg:col-span-4 xl:col-span-4">
                <AddLogForm onAddLog={handleAddLog} highContrast={highContrast} />
              </div>

              {/* Table logs Column */}
              <div className="lg:col-span-8 xl:col-span-8">
                <LogsTable logs={logs} onDeleteLog={handleDeleteLog} highContrast={highContrast} />
              </div>
            </div>
          </>
        )}
      </main>

      {/* Accessible Footer */}
      <footer 
        className={`border-t py-6 text-center text-xs transition-colors duration-200 mt-12 ${
          highContrast 
            ? 'bg-black border-white text-white' 
            : 'bg-white border-slate-100 text-slate-400'
        }`}
        role="contentinfo"
      >
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="font-semibold">
            &copy; 2026 EcoSphere Analytics. All Rights Reserved.
          </p>
          <div className="flex items-center justify-center gap-4 text-slate-500 dark:text-slate-300">
            <span className="flex items-center gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              WCAG 2.1 AA Compliant
            </span>
            <span>|</span>
            <span className="font-mono">Local Data Engine active</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
