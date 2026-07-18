/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Leaf, Eye, Type, BookOpen, AlertCircle } from 'lucide-react';

interface HeaderProps {
  fontSize: 'normal' | 'large' | 'extra';
  setFontSize: (size: 'normal' | 'large' | 'extra') => void;
  highContrast: boolean;
  setHighContrast: (val: boolean) => void;
  showReport: boolean;
  setShowReport: (val: boolean) => void;
  lastUpdated: string;
}

export default function Header({
  fontSize,
  setFontSize,
  highContrast,
  setHighContrast,
  showReport,
  setShowReport,
  lastUpdated,
}: HeaderProps) {
  return (
    <header 
      className={`border-b transition-colors duration-200 p-4 sm:p-6 ${
        highContrast 
          ? 'bg-black text-white border-white' 
          : 'bg-white text-slate-800 border-slate-200'
      }`}
      role="banner"
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Branding & Subtitle */}
        <div>
          <div className="flex items-center gap-2.5">
            <div 
              className={`p-2 rounded-xl flex items-center justify-center ${
                highContrast ? 'bg-white text-black' : 'bg-green-50 text-green-600'
              }`}
              aria-hidden="true"
            >
              <Leaf className="w-6 h-6" />
            </div>
            <div>
              <h1 
                id="main-title" 
                className="font-sans font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-inherit"
              >
                EcoSphere Dashboard
              </h1>
            </div>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-300 max-w-xl">
            Interactive Personal Sustainability & Carbon Footprint Center. Track, filter, and offset emissions with rigorous WCAG 2.1 AA accessible interfaces.
          </p>
        </div>

        {/* Accessibility & Documentation Toolbar */}
        <div className="flex flex-wrap items-center gap-3" role="toolbar" aria-label="Accessibility and view settings">
          {/* Font Size Adjuster */}
          <div 
            className={`flex items-center rounded-lg border p-1 ${
              highContrast ? 'border-white bg-black' : 'border-slate-200 bg-slate-50'
            }`}
            aria-label="Font size adjustments"
          >
            <div className="px-2 text-xs font-semibold text-slate-500 dark:text-slate-300 flex items-center gap-1" aria-hidden="true">
              <Type className="w-3.5 h-3.5" />
              Size
            </div>
            <button
              onClick={() => setFontSize('normal')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                fontSize === 'normal'
                  ? highContrast 
                    ? 'bg-white text-black font-bold' 
                    : 'bg-white text-slate-800 shadow-xs border border-slate-200/50'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
              aria-pressed={fontSize === 'normal'}
              aria-label="Set text size to normal"
            >
              A
            </button>
            <button
              onClick={() => setFontSize('large')}
              className={`px-2.5 py-1 text-sm font-medium rounded-md transition-all ${
                fontSize === 'large'
                  ? highContrast 
                    ? 'bg-white text-black font-bold' 
                    : 'bg-white text-slate-800 shadow-xs border border-slate-200/50'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
              aria-pressed={fontSize === 'large'}
              aria-label="Set text size to large"
            >
              A+
            </button>
            <button
              onClick={() => setFontSize('extra')}
              className={`px-2.5 py-1 text-base font-bold rounded-md transition-all ${
                fontSize === 'extra'
                  ? highContrast 
                    ? 'bg-white text-black font-bold' 
                    : 'bg-white text-slate-800 shadow-xs border border-slate-200/50'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
              aria-pressed={fontSize === 'extra'}
              aria-label="Set text size to extra large"
            >
              A++
            </button>
          </div>

          {/* High Contrast Toggle */}
          <button
            onClick={() => setHighContrast(!highContrast)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
              highContrast
                ? 'bg-white text-black border-white hover:bg-slate-100'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
            }`}
            aria-pressed={highContrast}
            aria-label="Toggle extreme high-contrast mode for readability"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>High Contrast</span>
          </button>

          {/* Project Report Overlay Toggle */}
          <button
            onClick={() => setShowReport(!showReport)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
              showReport
                ? 'bg-green-600 border-green-600 text-white hover:bg-green-700 shadow-sm'
                : highContrast
                  ? 'bg-black border-white text-white hover:bg-white hover:text-black'
                  : 'bg-white border-green-200 text-green-700 hover:bg-green-50 shadow-xs'
            }`}
            aria-pressed={showReport}
            aria-label="Toggle Project Design and Accessibility Report overlay"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Project Report</span>
          </button>
        </div>
      </div>
      
      {/* Alert Banner for Screen Readers & Live State */}
      <div className="sr-only" role="status" aria-live="polite">
        Current view setting: Font size is {fontSize}, high contrast is {highContrast ? 'active' : 'inactive'}. {showReport ? 'Project report panel is open.' : 'Project report panel is closed.'}
      </div>
    </header>
  );
}
