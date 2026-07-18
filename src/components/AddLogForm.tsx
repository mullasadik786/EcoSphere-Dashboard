/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ActivityLog } from '../types';
import { 
  Zap, 
  Car, 
  Trash2, 
  Soup, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  Sparkles, 
  HelpCircle,
  Clock,
  ArrowRight
} from 'lucide-react';

interface AddLogFormProps {
  onAddLog: (log: Omit<ActivityLog, 'id'>) => void;
  highContrast: boolean;
}

type StepId = 'energy' | 'transport' | 'waste' | 'food';

export default function AddLogForm({ onAddLog, highContrast }: AddLogFormProps) {
  // Wizard Mode Selector: Single Log vs 4-Page Assessment
  const [activeTab, setActiveTab] = useState<'audit' | 'single'>('audit');
  
  // Current step state
  const [currentStep, setCurrentStep] = useState<number>(1);

  // --- WIZARD FORM STATE ---
  // Page 1: Energy
  const [electricityKwh, setElectricityKwh] = useState<number>(350);
  const [heatingType, setHeatingType] = useState<'heat-pump' | 'natural-gas' | 'oil' | 'none'>('natural-gas');
  const [solarBlend, setSolarBlend] = useState<number>(40);

  // Page 2: Transport
  const [commuteMiles, setCommuteMiles] = useState<number>(120);
  const [vehicleType, setVehicleType] = useState<'suv' | 'sedan' | 'hybrid' | 'ev'>('sedan');
  const [flightHours, setFlightHours] = useState<number>(10);

  // Page 3: Waste
  const [landfillBags, setLandfillBags] = useState<number>(2);
  const [doesCompost, setDoesCompost] = useState<boolean>(true);
  const [recycleRatio, setRecycleRatio] = useState<number>(75);

  // Page 4: Food
  const [dietType, setDietType] = useState<'meat-heavy' | 'balanced' | 'vegetarian' | 'vegan'>('balanced');
  const [localRatio, setLocalRatio] = useState<number>(30);
  const [auditNotes, setAuditNotes] = useState<string>('Comprehensive personal quarterly sustainability assessment.');

  // --- SINGLE LOG STATE ---
  const [singleActivity, setSingleActivity] = useState('');
  const [singleCategory, setSingleCategory] = useState<'Energy' | 'Transport' | 'Waste' | 'Food'>('Energy');
  const [singleEmissions, setSingleEmissions] = useState<number>(8.5);
  const [singleOffset, setSingleOffset] = useState<number>(0.0);
  const [singleDate, setSingleDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [singleNotes, setSingleNotes] = useState('');

  // UI status states
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // --- CALCULATORS ---
  // Page 1: Energy Emission Formula
  const calculateEnergyEmissions = (): number => {
    const baseGridFactor = 0.38; // kg CO2e per kWh
    const renewableReduction = (100 - solarBlend) / 100;
    const powerEm = electricityKwh * baseGridFactor * renewableReduction;
    
    let heatingEm = 0;
    if (heatingType === 'natural-gas') heatingEm = 120.0;
    else if (heatingType === 'oil') heatingEm = 180.0;
    else if (heatingType === 'heat-pump') heatingEm = 35.0;

    return parseFloat((powerEm + heatingEm).toFixed(1));
  };

  // Page 2: Transport Emission Formula
  const calculateTransportEmissions = (): number => {
    let factor = 0.411; // SUV
    if (vehicleType === 'sedan') factor = 0.302;
    else if (vehicleType === 'hybrid') factor = 0.160;
    else if (vehicleType === 'ev') factor = 0.050; // Grid mix EV

    const commuteEm = commuteMiles * factor * 4.3; // Monthly
    const flightEm = flightHours * 90.0; // Flat estimate per flight hour

    return parseFloat((commuteEm + flightEm).toFixed(1));
  };

  // Page 3: Waste Emission Formula
  const calculateWasteEmissions = (): number => {
    const baseWaste = landfillBags * 8.5; // kg CO2e per bag
    const recycleCredit = (recycleRatio / 100) * 4.0;
    const compostCredit = doesCompost ? 6.5 : 0;
    
    return parseFloat(Math.max(1.0, baseWaste - recycleCredit - compostCredit).toFixed(1));
  };

  // Page 4: Food Emission Formula
  const calculateFoodEmissions = (): number => {
    let baseDiet = 220.0; // Meat intensive
    if (dietType === 'balanced') baseDiet = 145.0;
    else if (dietType === 'vegetarian') baseDiet = 85.0;
    else if (dietType === 'vegan') baseDiet = 45.0;

    const localSavings = (localRatio / 100) * 15.0;
    return parseFloat(Math.max(10.0, baseDiet - localSavings).toFixed(1));
  };

  // Cumulative Wizard Summary values
  const totalWizardEmissions = parseFloat(
    (
      calculateEnergyEmissions() +
      calculateTransportEmissions() +
      calculateWasteEmissions() +
      calculateFoodEmissions()
    ).toFixed(1)
  );

  const calculateImpactLabel = (val: number): 'High' | 'Medium' | 'Low' => {
    if (val > 150) return 'High';
    if (val >= 50) return 'Medium';
    return 'Low';
  };

  // Submit complete 4-page profile
  const handleWizardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    const currentDate = new Date().toISOString().split('T')[0];

    try {
      // 1. Submit Page 1: Energy Profile
      onAddLog({
        date: currentDate,
        activity: `Household Energy Assessment (${heatingType === 'none' ? 'No Heat' : heatingType})`,
        category: 'Energy',
        impact: calculateImpactLabel(calculateEnergyEmissions()),
        emissions: calculateEnergyEmissions(),
        offset: parseFloat((calculateEnergyEmissions() * (solarBlend / 100) * 0.5).toFixed(1)),
        notes: `Energy profile with solar/green energy blended at ${solarBlend}%.`
      });

      // 2. Submit Page 2: Transit Profile
      onAddLog({
        date: currentDate,
        activity: `Transit Audit (${vehicleType.toUpperCase()} + Flights)`,
        category: 'Transport',
        impact: calculateImpactLabel(calculateTransportEmissions()),
        emissions: calculateTransportEmissions(),
        offset: 0,
        notes: `Recorded transit profile driving ${commuteMiles} miles/wk with ${flightHours} annual flight hours.`
      });

      // 3. Submit Page 3: Waste Audit
      onAddLog({
        date: currentDate,
        activity: `Circular Waste Assessment`,
        category: 'Waste',
        impact: calculateImpactLabel(calculateWasteEmissions()),
        emissions: calculateWasteEmissions(),
        offset: doesCompost ? 5.0 : 0.0,
        notes: `Recycling percentage is at ${recycleRatio}% with compost system actively ${doesCompost ? 'enabled' : 'disabled'}.`
      });

      // 4. Submit Page 4: Dietary Habits
      onAddLog({
        date: currentDate,
        activity: `Dietary Habit Audit (${dietType.toUpperCase()})`,
        category: 'Food',
        impact: calculateImpactLabel(calculateFoodEmissions()),
        emissions: calculateFoodEmissions(),
        offset: parseFloat((localRatio * 0.1).toFixed(1)),
        notes: `${dietType} diet with ${localRatio}% organic/locally produced items. ${auditNotes}`
      });

      // Reset Wizard state to step 1 and display congratulations
      setSuccess(true);
      setCurrentStep(1);
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError('An error occurred compiling your carbon assessment profile.');
    }
  };

  // Submit simple single custom activity metric
  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!singleActivity.trim()) {
      setError('Please describe the carbon footprint activity.');
      return;
    }

    const net = singleEmissions - singleOffset;
    if (net < 0) {
      setError('Offsets cannot exceed gross emission values.');
      return;
    }

    onAddLog({
      date: singleDate,
      activity: singleActivity.trim(),
      category: singleCategory,
      impact: singleEmissions > 15 ? 'High' : singleEmissions >= 5 ? 'Medium' : 'Low',
      emissions: Number(singleEmissions),
      offset: Number(singleOffset),
      notes: singleNotes.trim() || 'Custom single recorded activity.'
    });

    setSingleActivity('');
    setSingleNotes('');
    setSuccess(true);
    setTimeout(() => setSuccess(false), 4000);
  };

  return (
    <article 
      className={`rounded-3xl border p-6 transition-colors duration-200 h-full flex flex-col ${
        highContrast 
          ? 'bg-black text-white border-white border-2' 
          : 'bg-white text-slate-800 border-slate-200 shadow-xs'
      }`}
      aria-labelledby="submission-center-title"
    >
      {/* Tab Selectors */}
      <div className="flex border-b border-slate-100 dark:border-slate-800 pb-4 mb-5 gap-1.5" role="tablist" aria-label="Input submission methods">
        <button
          onClick={() => { setActiveTab('audit'); setError(''); }}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'audit'
              ? highContrast
                ? 'bg-white text-black font-black'
                : 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-400 dark:text-slate-300 hover:text-slate-600 dark:hover:text-white'
          }`}
          role="tab"
          aria-selected={activeTab === 'audit'}
          aria-controls="wizard-tab-panel"
        >
          4-Page Full Audit
        </button>
        <button
          onClick={() => { setActiveTab('single'); setError(''); }}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'single'
              ? highContrast
                ? 'bg-white text-black font-black'
                : 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-400 dark:text-slate-300 hover:text-slate-600 dark:hover:text-white'
          }`}
          role="tab"
          aria-selected={activeTab === 'single'}
          aria-controls="single-tab-panel"
        >
          Quick Custom Log
        </button>
      </div>

      <div className="flex-grow flex flex-col justify-between">
        {activeTab === 'audit' ? (
          /* ========================================================= */
          /* WIZARD FLOW (4-PAGE INFORMATION SUBMISSION) */
          /* ========================================================= */
          <div id="wizard-tab-panel" role="tabpanel" aria-labelledby="submission-center-title" className="flex-grow flex flex-col justify-between">
            <div>
              {/* Stepper progress indicator */}
              <div className="flex items-center justify-between mb-6" aria-label="Assessment progress steps">
                {[1, 2, 3, 4].map((step) => (
                  <React.Fragment key={step}>
                    <div className="flex flex-col items-center relative z-10">
                      <button
                        onClick={() => currentStep > step && setCurrentStep(step)}
                        disabled={currentStep < step}
                        className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-all ${
                          currentStep === step
                            ? highContrast ? 'bg-white text-black border-2 border-black' : 'bg-indigo-600 text-white shadow-xs scale-110'
                            : currentStep > step
                              ? highContrast ? 'bg-black text-white border-2 border-white' : 'bg-emerald-500 text-white'
                              : highContrast ? 'bg-black text-slate-500 border border-slate-800' : 'bg-slate-100 text-slate-400'
                        }`}
                        aria-label={`Go to step ${step}`}
                        aria-current={currentStep === step ? 'step' : undefined}
                      >
                        {currentStep > step ? <CheckCircle2 className="w-4 h-4" /> : step}
                      </button>
                      <span className={`text-[9px] font-bold mt-1.5 uppercase tracking-wider ${
                        currentStep === step ? 'text-indigo-600 dark:text-white' : 'text-slate-400'
                      }`}>
                        {step === 1 ? 'Energy' : step === 2 ? 'Transit' : step === 3 ? 'Waste' : 'Food'}
                      </span>
                    </div>
                    {step < 4 && (
                      <div className={`flex-grow h-0.5 mx-2 -mt-4 transition-all ${
                        currentStep > step 
                          ? highContrast ? 'bg-white' : 'bg-emerald-500' 
                          : highContrast ? 'bg-slate-800' : 'bg-slate-100'
                      }`} />
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Multi-page content panels with framer-motion */}
              <div className="min-h-[220px]">
                <AnimatePresence mode="wait">
                  {currentStep === 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.15 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2 mb-2">
                        <Zap className="w-4 h-4 text-blue-500" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">Page 1: Energy & Grid Profile</h3>
                      </div>

                      {/* Electricity input */}
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label htmlFor="aud-electricity" className="text-xs font-bold text-slate-700 dark:text-slate-300">Power Consumed</label>
                          <span className="text-xs font-mono font-bold text-indigo-600 dark:text-white">{electricityKwh} kWh / mo</span>
                        </div>
                        <input
                          id="aud-electricity"
                          type="range"
                          min="50"
                          max="1000"
                          step="10"
                          value={electricityKwh}
                          onChange={(e) => setElectricityKwh(parseInt(e.target.value))}
                          className="w-full accent-indigo-600"
                        />
                      </div>

                      {/* Solar blend */}
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label htmlFor="aud-solar" className="text-xs font-bold text-slate-700 dark:text-slate-300">Green / Renewable tariff blend</label>
                          <span className="text-xs font-mono font-bold text-green-600 dark:text-white">{solarBlend}% Solar/Wind</span>
                        </div>
                        <input
                          id="aud-solar"
                          type="range"
                          min="0"
                          max="100"
                          value={solarBlend}
                          onChange={(e) => setSolarBlend(parseInt(e.target.value))}
                          className="w-full accent-green-500"
                        />
                      </div>

                      {/* Heating Source */}
                      <div>
                        <label htmlFor="aud-heating" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Primary Heating Fuel</label>
                        <select
                          id="aud-heating"
                          value={heatingType}
                          onChange={(e) => setHeatingType(e.target.value as any)}
                          className={`w-full text-xs p-2.5 rounded-xl border font-bold ${
                            highContrast ? 'bg-black text-white border-white' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <option value="natural-gas">Natural Gas Furnace</option>
                          <option value="oil">Fuel Oil Boiler</option>
                          <option value="heat-pump">Electric Heat Pump (High Efficiency)</option>
                          <option value="none">Biomass or Unheated/None</option>
                        </select>
                      </div>
                    </motion.div>
                  )}

                  {currentStep === 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.15 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2 mb-2">
                        <Car className="w-4 h-4 text-amber-500" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">Page 2: Mobile & Transit Audit</h3>
                      </div>

                      {/* Commute distance */}
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label htmlFor="aud-commute" className="text-xs font-bold text-slate-700 dark:text-slate-300">Commute Distance</label>
                          <span className="text-xs font-mono font-bold text-indigo-600 dark:text-white">{commuteMiles} miles / week</span>
                        </div>
                        <input
                          id="aud-commute"
                          type="range"
                          min="0"
                          max="500"
                          step="10"
                          value={commuteMiles}
                          onChange={(e) => setCommuteMiles(parseInt(e.target.value))}
                          className="w-full accent-indigo-600"
                        />
                      </div>

                      {/* Vehicle efficiency type */}
                      <div>
                        <label htmlFor="aud-vehicle" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Primary Vehicle Class</label>
                        <select
                          id="aud-vehicle"
                          value={vehicleType}
                          onChange={(e) => setVehicleType(e.target.value as any)}
                          className={`w-full text-xs p-2.5 rounded-xl border font-bold ${
                            highContrast ? 'bg-black text-white border-white' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <option value="suv">Gas-powered Large SUV / Truck</option>
                          <option value="sedan">Gas-powered Midsize Sedan</option>
                          <option value="hybrid">Hybrid Engine Vehicle</option>
                          <option value="ev">100% Battery Electric Vehicle (EV)</option>
                        </select>
                      </div>

                      {/* Flight hours */}
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label htmlFor="aud-flights" className="text-xs font-bold text-slate-700 dark:text-slate-300">Commercial Flight Duration</label>
                          <span className="text-xs font-mono font-bold text-amber-600 dark:text-white">{flightHours} hours / year</span>
                        </div>
                        <input
                          id="aud-flights"
                          type="range"
                          min="0"
                          max="80"
                          step="2"
                          value={flightHours}
                          onChange={(e) => setFlightHours(parseInt(e.target.value))}
                          className="w-full accent-amber-500"
                        />
                      </div>
                    </motion.div>
                  )}

                  {currentStep === 3 && (
                    <motion.div
                      key="step3"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.15 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2 mb-2">
                        <Trash2 className="w-4 h-4 text-emerald-500" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">Page 3: Consumption & Waste Tracker</h3>
                      </div>

                      {/* Landfill bags */}
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label htmlFor="aud-landfill" className="text-xs font-bold text-slate-700 dark:text-slate-300">Landfill Garbage Volume</label>
                          <span className="text-xs font-mono font-bold text-indigo-600 dark:text-white">{landfillBags} bags / week</span>
                        </div>
                        <input
                          id="aud-landfill"
                          type="range"
                          min="0"
                          max="8"
                          value={landfillBags}
                          onChange={(e) => setLandfillBags(parseInt(e.target.value))}
                          className="w-full accent-indigo-600"
                        />
                      </div>

                      {/* Composting habit */}
                      <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50">
                        <div>
                          <label htmlFor="aud-compost" className="text-xs font-bold text-slate-800 dark:text-white">Active Food Composting</label>
                          <p className="text-[10px] text-slate-400 mt-0.5">Diverts kitchen waste from generating methane.</p>
                        </div>
                        <input
                          id="aud-compost"
                          type="checkbox"
                          checked={doesCompost}
                          onChange={(e) => setDoesCompost(e.target.checked)}
                          className="w-4.5 h-4.5 accent-emerald-500 rounded border-slate-300"
                        />
                      </div>

                      {/* Recycling ratio */}
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label htmlFor="aud-recycle" className="text-xs font-bold text-slate-700 dark:text-slate-300">Recycled Percentage</label>
                          <span className="text-xs font-mono font-bold text-green-600 dark:text-white">{recycleRatio}% recycled</span>
                        </div>
                        <input
                          id="aud-recycle"
                          type="range"
                          min="0"
                          max="100"
                          step="5"
                          value={recycleRatio}
                          onChange={(e) => setRecycleRatio(parseInt(e.target.value))}
                          className="w-full accent-green-500"
                        />
                      </div>
                    </motion.div>
                  )}

                  {currentStep === 4 && (
                    <motion.div
                      key="step4"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.15 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2 mb-2">
                        <Soup className="w-4 h-4 text-red-500" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">Page 4: Nutritional Balance & Confirm</h3>
                      </div>

                      {/* Diet Profile Selection */}
                      <div>
                        <label htmlFor="aud-diet" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Weekly Diet Profile</label>
                        <select
                          id="aud-diet"
                          value={dietType}
                          onChange={(e) => setDietType(e.target.value as any)}
                          className={`w-full text-xs p-2.5 rounded-xl border font-bold ${
                            highContrast ? 'bg-black text-white border-white' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <option value="meat-heavy">Meat-heavy / Typical High Footprint Diet</option>
                          <option value="balanced">Balanced / Reduced Red Meat Intake</option>
                          <option value="vegetarian">100% Vegetarian (No Fish/Meat)</option>
                          <option value="vegan">100% Plant-Based / Vegan (No Dairy/Eggs)</option>
                        </select>
                      </div>

                      {/* Locally sourced ratio */}
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label htmlFor="aud-local" className="text-xs font-bold text-slate-700 dark:text-slate-300">Local or Organic Sourced Produce</label>
                          <span className="text-xs font-mono font-bold text-red-500 dark:text-white">{localRatio}% local</span>
                        </div>
                        <input
                          id="aud-local"
                          type="range"
                          min="0"
                          max="100"
                          step="10"
                          value={localRatio}
                          onChange={(e) => setLocalRatio(parseInt(e.target.value))}
                          className="w-full accent-red-500"
                        />
                      </div>

                      {/* Notes summary input */}
                      <div>
                        <label htmlFor="aud-notes" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Overview Note</label>
                        <textarea
                          id="aud-notes"
                          rows={2}
                          value={auditNotes}
                          onChange={(e) => setAuditNotes(e.target.value)}
                          className={`w-full text-xs p-2.5 rounded-xl border font-medium ${
                            highContrast ? 'bg-black text-white border-white' : 'bg-slate-50 border-slate-200 focus:bg-white'
                          }`}
                          placeholder="Summary note for this monthly audit cycle..."
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Stepper Navigation buttons and Live Preview */}
            <div className="pt-4 space-y-3.5 mt-4 border-t border-slate-100 dark:border-slate-800">
              {/* Validation errors */}
              {error && (
                <div className="p-2.5 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs flex items-center gap-1.5" role="alert">
                  <span className="font-bold">{error}</span>
                </div>
              )}

              {/* Success congratulations banners */}
              {success && (
                <div className="p-3 bg-green-50 text-emerald-700 border border-green-200 rounded-xl text-xs flex flex-col gap-1" role="status">
                  <div className="flex items-center gap-1.5 font-bold">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span>4-Page Audit Compiled Successfully!</span>
                  </div>
                  <p className="text-[10px] text-emerald-600 font-medium">Your bento cards, stacked charts, and log list updated instantly.</p>
                </div>
              )}

              {/* Cumulative calculated live preview card */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block font-semibold text-[10px] uppercase">Interactive Est. Net Score</span>
                  <span className={`font-extrabold text-sm ${
                    totalWizardEmissions > 500 
                      ? 'text-red-500' 
                      : totalWizardEmissions > 250 
                        ? 'text-amber-500' 
                        : 'text-green-600'
                  }`}>
                    {totalWizardEmissions.toLocaleString()} kg CO2e
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block font-semibold text-[10px] uppercase">Intensity</span>
                  <span className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[10px] bg-slate-100/80 dark:bg-slate-800 px-2 py-0.5 rounded-full border">
                    {calculateImpactLabel(totalWizardEmissions / 4)}
                  </span>
                </div>
              </div>

              {/* Footer navigation button array */}
              <div className="flex items-center justify-between gap-3">
                {currentStep > 1 ? (
                  <button
                    onClick={() => setCurrentStep(prev => prev - 1)}
                    className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      highContrast
                        ? 'border-white text-white hover:bg-white hover:text-black'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                ) : (
                  <div className="w-10" />
                )}

                {currentStep < 4 ? (
                  <button
                    onClick={() => setCurrentStep(prev => prev + 1)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      highContrast
                        ? 'bg-white text-black border border-white hover:bg-slate-100'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    <span>Next Page</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={handleWizardSubmit}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      highContrast
                        ? 'bg-white text-black border border-white hover:bg-slate-100'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                    }`}
                  >
                    <span>Submit 4-Page Audit</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* ========================================================= */
          /* SINGLE LOG INPUT FORM */
          /* ========================================================= */
          <form id="single-tab-panel" role="tabpanel" aria-labelledby="submission-center-title" onSubmit={handleSingleSubmit} className="flex-grow flex flex-col justify-between">
            <div className="space-y-3.5">
              {/* Activity Description */}
              <div>
                <label 
                  htmlFor="form-activity" 
                  className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${
                    highContrast ? 'text-white' : 'text-slate-500'
                  }`}
                >
                  Activity Description *
                </label>
                <input
                  id="form-activity"
                  type="text"
                  required
                  placeholder="e.g. Purchased local food basket"
                  value={singleActivity}
                  onChange={(e) => setSingleActivity(e.target.value)}
                  className={`w-full text-xs p-2.5 rounded-xl border font-medium ${
                    highContrast 
                      ? 'bg-black text-white border-white' 
                      : 'bg-slate-50 border-slate-200 focus:bg-white focus:ring-1 focus:ring-green-500'
                  }`}
                />
              </div>

              {/* Category selector & Date selector */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label 
                    htmlFor="form-category" 
                    className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-300"
                  >
                    Category
                  </label>
                  <select
                    id="form-category"
                    value={singleCategory}
                    onChange={(e) => setSingleCategory(e.target.value as any)}
                    className={`w-full text-xs p-2.5 rounded-xl border font-bold ${
                      highContrast ? 'bg-black text-white border-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <option value="Energy">Energy</option>
                    <option value="Transport">Transport</option>
                    <option value="Waste">Waste</option>
                    <option value="Food">Food</option>
                  </select>
                </div>

                <div>
                  <label 
                    htmlFor="form-date" 
                    className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-300"
                  >
                    Date
                  </label>
                  <input
                    id="form-date"
                    type="date"
                    required
                    value={singleDate}
                    onChange={(e) => setSingleDate(e.target.value)}
                    className={`w-full text-xs p-2.5 rounded-xl border font-semibold ${
                      highContrast ? 'bg-black text-white border-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>
              </div>

              {/* Emissions & Offsets */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label 
                    htmlFor="form-emissions" 
                    className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-300"
                  >
                    Gross (kg CO2)
                  </label>
                  <input
                    id="form-emissions"
                    type="number"
                    step="0.1"
                    min="0"
                    value={singleEmissions}
                    onChange={(e) => setSingleEmissions(parseFloat(e.target.value) || 0)}
                    className={`w-full text-xs p-2.5 rounded-xl border font-mono font-bold ${
                      highContrast ? 'bg-black text-white border-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>

                <div>
                  <label 
                    htmlFor="form-offset" 
                    className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-300"
                  >
                    Offset (kg)
                  </label>
                  <input
                    id="form-offset"
                    type="number"
                    step="0.1"
                    min="0"
                    value={singleOffset}
                    onChange={(e) => setSingleOffset(parseFloat(e.target.value) || 0)}
                    className={`w-full text-xs p-2.5 rounded-xl border font-mono font-bold ${
                      highContrast ? 'bg-black text-white border-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>
              </div>

              {/* Single explanatory Notes */}
              <div>
                <label 
                  htmlFor="form-notes" 
                  className="block text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-500 dark:text-slate-300"
                >
                  Explanatory Notes
                </label>
                <textarea
                  id="form-notes"
                  placeholder="e.g. Verified by carbon credit certificate."
                  value={singleNotes}
                  onChange={(e) => setSingleNotes(e.target.value)}
                  rows={2}
                  className={`w-full text-xs p-2.5 rounded-xl border font-medium ${
                    highContrast 
                      ? 'bg-black text-white border-white' 
                      : 'bg-slate-50 border-slate-200 focus:bg-white'
                  }`}
                />
              </div>
            </div>

            <div className="pt-4 space-y-3">
              {/* Validation errors */}
              {error && (
                <div className="p-2.5 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs font-bold" role="alert">
                  {error}
                </div>
              )}

              {/* Success banners */}
              {success && (
                <div className="p-3 bg-green-50 text-green-700 border border-green-200 rounded-xl text-xs font-bold" role="status">
                  Activity successfully logged and calculated!
                </div>
              )}

              {/* Net preview tracker */}
              <div className="flex items-center justify-between text-xs p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl font-semibold">
                <span className="text-slate-500 dark:text-slate-300">Live Custom Net:</span>
                <span className={`font-bold ${
                  singleEmissions - singleOffset > 15 ? 'text-red-500' : 'text-green-600'
                }`}>
                  {(singleEmissions - singleOffset).toFixed(1)} kg CO2e
                </span>
              </div>

              <button
                type="submit"
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  highContrast
                    ? 'bg-white text-black border border-white hover:bg-slate-100'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                Record Metric
              </button>
            </div>
          </form>
        )}
      </div>
    </article>
  );
}

