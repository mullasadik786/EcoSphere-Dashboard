/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { ActivityLog } from '../types';
import { 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  Filter, 
  X, 
  AlertTriangle, 
  Info,
  Calendar,
  Layers,
  ArrowUpDown
} from 'lucide-react';

interface LogsTableProps {
  logs: ActivityLog[];
  onDeleteLog?: (id: string) => void;
  highContrast: boolean;
}

type SortField = 'date' | 'activity' | 'category' | 'emissions';
type SortOrder = 'asc' | 'desc';

export default function LogsTable({ logs, onDeleteLog, highContrast }: LogsTableProps) {
  // Filters & State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedImpact, setSelectedImpact] = useState<string>('All');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Reset page when filters change
  const handleFilterChange = (filterType: 'category' | 'impact' | 'search', value: string) => {
    if (filterType === 'category') setSelectedCategory(value);
    if (filterType === 'impact') setSelectedImpact(value);
    if (filterType === 'search') setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
    setCurrentPage(1);
  };

  // Memoized filtered and sorted logs
  const processedLogs = useMemo(() => {
    let result = [...logs];

    // 1. Apply Search Filter
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        log => 
          log.activity.toLowerCase().includes(term) || 
          log.notes.toLowerCase().includes(term)
      );
    }

    // 2. Apply Category Filter
    if (selectedCategory !== 'All') {
      result = result.filter(log => log.category === selectedCategory);
    }

    // 3. Apply Impact Filter
    if (selectedImpact !== 'All') {
      result = result.filter(log => log.impact === selectedImpact);
    }

    // 4. Apply Sorting
    result.sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (sortField === 'date') {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      } else if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [logs, searchTerm, selectedCategory, selectedImpact, sortField, sortOrder]);

  // Paginated data
  const totalItems = processedLogs.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLogs = useMemo(() => {
    return processedLogs.slice(startIndex, startIndex + itemsPerPage);
  }, [processedLogs, startIndex]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedImpact('All');
    setSortField('date');
    setSortOrder('desc');
    setCurrentPage(1);
  };

  const getImpactBadge = (impact: string) => {
    const baseClass = "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1";
    if (highContrast) return `${baseClass} border border-white bg-black text-white`;
    
    switch (impact.toLowerCase()) {
      case 'high':
        return `${baseClass} bg-red-50 text-red-700 border border-red-200`;
      case 'medium':
        return `${baseClass} bg-amber-50 text-amber-700 border border-amber-200`;
      case 'low':
        return `${baseClass} bg-green-50 text-green-700 border border-green-200`;
      default:
        return `${baseClass} bg-slate-50 text-slate-700 border border-slate-200`;
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />;
    }
    return sortOrder === 'asc' 
      ? <ChevronUp className="w-3.5 h-3.5 text-green-600 dark:text-white" />
      : <ChevronDown className="w-3.5 h-3.5 text-green-600 dark:text-white" />;
  };

  return (
    <article 
      className={`rounded-3xl border p-6 transition-colors duration-200 ${
        highContrast 
          ? 'bg-black text-white border-white border-2' 
          : 'bg-white text-slate-800 border-slate-200 shadow-xs'
      }`}
      aria-labelledby="logs-table-title"
    >
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-5">
        <div>
          <h2 id="logs-table-title" className="text-lg font-bold text-slate-900 dark:text-white">
            Daily Activity Log
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-300 mt-1">
            Browse, sort, and search your recorded household and travel footprint records.
          </p>
        </div>

        {/* Filters Panel */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Bar */}
          <div className="relative flex-grow sm:flex-grow-0 sm:min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search activities..."
              value={searchTerm}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className={`w-full text-xs pl-9 pr-8 py-2 rounded-xl border transition-colors ${
                highContrast 
                  ? 'bg-black text-white border-white focus:ring-1 focus:ring-white' 
                  : 'bg-slate-50 text-slate-800 border-slate-200 focus:bg-white focus:ring-1 focus:ring-green-500'
              }`}
              aria-label="Search carbon activities"
            />
            {searchTerm && (
              <button 
                onClick={() => handleFilterChange('search', '')}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search input"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Dropdown */}
          <div className="flex items-center gap-1.5 text-xs">
            <label htmlFor="category-select" className="font-bold text-slate-500 dark:text-slate-300 hidden sm:inline">Category:</label>
            <select
              id="category-select"
              value={selectedCategory}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className={`text-xs p-2 rounded-xl border font-semibold ${
                highContrast 
                  ? 'bg-black text-white border-white' 
                  : 'bg-slate-50 text-slate-800 border-slate-200'
              }`}
              aria-label="Filter logs by consumption category"
            >
              <option value="All">All Categories</option>
              <option value="Energy">Energy</option>
              <option value="Transport">Transport</option>
              <option value="Waste">Waste</option>
              <option value="Food">Food</option>
            </select>
          </div>

          {/* Impact Dropdown */}
          <div className="flex items-center gap-1.5 text-xs">
            <label htmlFor="impact-select" className="font-bold text-slate-500 dark:text-slate-300 hidden sm:inline">Impact:</label>
            <select
              id="impact-select"
              value={selectedImpact}
              onChange={(e) => handleFilterChange('impact', e.target.value)}
              className={`text-xs p-2 rounded-xl border font-semibold ${
                highContrast 
                  ? 'bg-black text-white border-white' 
                  : 'bg-slate-50 text-slate-800 border-slate-200'
              }`}
              aria-label="Filter logs by carbon emission impact intensity"
            >
              <option value="All">All Impacts</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Clear Filters Button */}
          {(searchTerm || selectedCategory !== 'All' || selectedImpact !== 'All') && (
            <button
              onClick={clearFilters}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                highContrast
                  ? 'border border-white bg-black text-white hover:bg-white hover:text-black'
                  : 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100'
              }`}
              aria-label="Clear all text searches and filters"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Screen Reader Announcements */}
      <div className="sr-only" role="status" aria-live="polite">
        Showing {totalItems} of {logs.length} logs. Page {currentPage} of {totalPages}.
      </div>

      {/* Responsive Table for large screens, card view for mobile */}
      {totalItems === 0 ? (
        <div className="py-12 text-center rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800">
          <AlertTriangle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-300">No matching activity records found.</p>
          <button 
            onClick={clearFilters} 
            className="mt-3 text-xs text-green-600 dark:text-white font-bold hover:underline"
          >
            Clear filters and search tags
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <caption className="sr-only">Detailed list of logged footprint activities and carbon scores</caption>
              <thead>
                <tr className={`border-b font-semibold ${highContrast ? 'border-white text-white' : 'border-slate-100 text-slate-400'}`}>
                  <th scope="col" className="pb-3.5 font-bold">
                    <button 
                      onClick={() => handleSort('date')} 
                      className="flex items-center gap-1 hover:text-slate-800 dark:hover:text-white"
                      aria-sort={sortField === 'date' ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'}
                    >
                      <span>Date</span>
                      {getSortIcon('date')}
                    </button>
                  </th>
                  <th scope="col" className="pb-3.5 font-bold pl-2">
                    <button 
                      onClick={() => handleSort('activity')} 
                      className="flex items-center gap-1 hover:text-slate-800 dark:hover:text-white"
                      aria-sort={sortField === 'activity' ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'}
                    >
                      <span>Activity Description</span>
                      {getSortIcon('activity')}
                    </button>
                  </th>
                  <th scope="col" className="pb-3.5 font-bold">
                    <button 
                      onClick={() => handleSort('category')} 
                      className="flex items-center gap-1 hover:text-slate-800 dark:hover:text-white"
                      aria-sort={sortField === 'category' ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'}
                    >
                      <span>Category</span>
                      {getSortIcon('category')}
                    </button>
                  </th>
                  <th scope="col" className="pb-3.5 font-bold text-center">Impact</th>
                  <th scope="col" className="pb-3.5 font-bold text-right">
                    <button 
                      onClick={() => handleSort('emissions')} 
                      className="flex items-center gap-1 ml-auto hover:text-slate-800 dark:hover:text-white"
                      aria-sort={sortField === 'emissions' ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'}
                    >
                      <span>Emissions (Net)</span>
                      {getSortIcon('emissions')}
                    </button>
                  </th>
                  {onDeleteLog && <th scope="col" className="pb-3.5 font-bold text-right pr-2">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-900">
                {paginatedLogs.map((log) => {
                  const netEmissions = log.emissions - log.offset;
                  return (
                    <tr 
                      key={log.id} 
                      className={`hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors ${
                        highContrast ? 'hover:bg-slate-900' : ''
                      }`}
                    >
                      <td className="py-4 font-mono font-medium text-slate-500 dark:text-slate-300">
                        {log.date}
                      </td>
                      <td className="py-4 pl-2 max-w-sm">
                        <p className="font-bold text-slate-900 dark:text-inherit text-sm">
                          {log.activity}
                        </p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-300 mt-0.5 font-medium line-clamp-1">
                          {log.notes}
                        </p>
                      </td>
                      <td className="py-4 font-semibold">
                        <span className="flex items-center gap-1.5">
                          <span 
                            className="w-2 h-2 rounded-full" 
                            style={{ 
                              backgroundColor: highContrast 
                                ? '#FFFFFF' 
                                : log.category === 'Energy' ? '#3B82F6' : log.category === 'Transport' ? '#F59E0B' : log.category === 'Waste' ? '#10B981' : '#EF4444' 
                            }} 
                          />
                          {log.category}
                        </span>
                      </td>
                      <td className="py-4 text-center">
                        <span className={getImpactBadge(log.impact)}>{log.impact}</span>
                      </td>
                      <td className="py-4 text-right">
                        <div>
                          <span className={`font-bold text-sm ${netEmissions > 15 ? 'text-red-500' : netEmissions < 0 ? 'text-green-600' : 'text-slate-800 dark:text-white'}`}>
                            {netEmissions > 0 ? `+${netEmissions.toFixed(1)}` : netEmissions.toFixed(1)} kg
                          </span>
                          {log.offset > 0 && (
                            <p className="text-[10px] text-green-600 font-semibold mt-0.5">
                              (Offset: {log.offset}kg)
                            </p>
                          )}
                        </div>
                      </td>
                      {onDeleteLog && (
                        <td className="py-4 text-right pr-2">
                          <button
                            onClick={() => onDeleteLog(log.id)}
                            className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition-colors ${
                              highContrast
                                ? 'border-white text-white hover:bg-white hover:text-black'
                                : 'text-red-600 border-red-100 hover:bg-red-50 hover:border-red-200'
                            }`}
                            aria-label={`Delete record for ${log.activity}`}
                          >
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className="md:hidden space-y-3" role="list" aria-label="Footprint log records mobile view">
            {paginatedLogs.map((log) => {
              const netEmissions = log.emissions - log.offset;
              return (
                <div 
                  key={log.id}
                  className={`p-4 rounded-xl border flex flex-col gap-3.5 transition-all ${
                    highContrast 
                      ? 'border-white bg-black' 
                      : 'bg-slate-5/50 border-slate-100 hover:border-slate-200'
                  }`}
                  role="listitem"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-semibold text-slate-400">
                          {log.date}
                        </span>
                        <span className={getImpactBadge(log.impact)}>{log.impact}</span>
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                        {log.activity}
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className={`text-base font-extrabold block ${netEmissions > 15 ? 'text-red-500' : netEmissions < 0 ? 'text-green-600' : 'text-slate-800 dark:text-white'}`}>
                        {netEmissions > 0 ? `+${netEmissions.toFixed(1)}` : netEmissions.toFixed(1)} kg
                      </span>
                      {log.offset > 0 && (
                        <span className="text-[9px] text-green-600 font-bold block mt-0.5">
                          Offset: -{log.offset}kg
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-300 font-medium leading-relaxed">
                    {log.notes}
                  </p>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100/70 dark:border-slate-800/80">
                    <span className="text-xs font-semibold flex items-center gap-1.5">
                      <span 
                        className="w-2 h-2 rounded-full" 
                        style={{ 
                          backgroundColor: highContrast 
                            ? '#FFFFFF' 
                            : log.category === 'Energy' ? '#3B82F6' : log.category === 'Transport' ? '#F59E0B' : log.category === 'Waste' ? '#10B981' : '#EF4444' 
                        }} 
                      />
                      {log.category}
                    </span>
                    
                    {onDeleteLog && (
                      <button
                        onClick={() => onDeleteLog(log.id)}
                        className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-all ${
                          highContrast
                            ? 'border-white text-white hover:bg-white hover:text-black'
                            : 'text-red-600 border-red-100 hover:bg-red-50 hover:border-red-200'
                        }`}
                        aria-label={`Delete record for ${log.activity}`}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Accessible Pagination controls */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-400 dark:text-slate-300">
              Showing <span className="font-bold text-slate-900 dark:text-white">{startIndex + 1}</span> to{' '}
              <span className="font-bold text-slate-900 dark:text-white">{Math.min(startIndex + itemsPerPage, totalItems)}</span> of{' '}
              <span className="font-bold text-slate-900 dark:text-white">{totalItems}</span> entries
            </p>

            <nav className="flex items-center gap-1.5" aria-label="Pagination Navigation">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className={`p-2 rounded-lg border transition-all flex items-center justify-center ${
                  currentPage === 1
                    ? 'text-slate-300 border-slate-100 cursor-not-allowed dark:border-slate-800 dark:text-slate-700'
                    : highContrast
                      ? 'border-white text-white hover:bg-white hover:text-black'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                }`}
                aria-label="Go to previous log table page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-8 h-8 rounded-lg text-xs font-semibold transition-all flex items-center justify-center border ${
                      currentPage === pageNum
                        ? highContrast
                          ? 'bg-white text-black font-bold border-white'
                          : 'bg-green-600 border-green-600 text-white shadow-xs'
                        : highContrast
                          ? 'border-white text-white hover:bg-white hover:text-black'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                    }`}
                    aria-label={`Go to page ${pageNum}`}
                    aria-current={currentPage === pageNum ? 'page' : undefined}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className={`p-2 rounded-lg border transition-all flex items-center justify-center ${
                  currentPage === totalPages
                    ? 'text-slate-300 border-slate-100 cursor-not-allowed dark:border-slate-800 dark:text-slate-700'
                    : highContrast
                      ? 'border-white text-white hover:bg-white hover:text-black'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                }`}
                aria-label="Go to next log table page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </nav>
          </div>
        </>
      )}
    </article>
  );
}
