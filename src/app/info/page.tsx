'use client';

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  ShieldCheck,
  Info,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Pill,
  Package,
  RefreshCw,
  Star,
} from 'lucide-react';

interface MedicineInfo {
  id: string;
  name: string;
  genericName: string;
  brandNames: string[];
  category: string;
  therapeuticClass: string;
  generalUses: string[];
  commonDosages: string[];
  precautions: string[];
  warnings: string[];
  storage: string;
  sideEffects: { common: string[]; serious: string[] };
  interactions: string[];
  pregnancyCategory?: string;
  disclaimer: string;
}

export default function MedicineInfoPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MedicineInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [allCategories, setAllCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');

  const searchMedicines = async (q: string, category?: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (category) params.set('category', category);

      const res = await fetch(`/api/medicine-info?${params}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.medicines || []);
        if (data.allCategories) {
          setAllCategories(data.allCategories);
        }
      }
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchMedicines('');
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      searchMedicines(query, selectedCategory);
    }, 350);
    return () => clearTimeout(timer);
  }, [query, selectedCategory]);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const getWarningColor = (warning: string) => {
    const lw = warning.toLowerCase();
    if (lw.includes('boxed') || lw.includes('contraindicated') || lw.includes('fetal')) {
      return 'bg-rose-50 border-rose-200 text-rose-800';
    }
    return 'bg-amber-50 border-amber-200 text-amber-800';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-900 flex items-center gap-2.5">
          <BookOpen className="w-6 h-6 text-brand-600" />
          <span>Medicine Information Reference</span>
        </h1>
        <p className="text-xs sm:text-sm text-navy-500 mt-1 max-w-2xl">
          Comprehensive pharmaceutical reference database covering general uses, precautions, drug interactions, storage, and clinical warnings for 12+ verified medication classes.
        </p>
      </div>

      {/* Disclaimer Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-blue-800">
        <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Clinical Reference Only:</span> Information presented here is sourced from verified pharmaceutical references and is strictly for educational and informational purposes. MediTrack AI does not prescribe, diagnose, or recommend medication changes. All dosage decisions require a licensed prescriber's guidance.
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-card flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search medicine by name (e.g. Metformin, Atorvastatin, Amoxicillin)..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={e => setSelectedCategory(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 md:w-52"
        >
          <option value="">All Categories</option>
          {allCategories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Results Count */}
      {!loading && (
        <p className="text-xs text-navy-500">
          Showing <strong className="text-navy-800">{results.length}</strong> medication{results.length !== 1 ? 's' : ''} in the verified reference database.
        </p>
      )}

      {/* Medicine Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200/80 p-5 h-48 animate-pulse">
              <div className="h-3 bg-slate-200 rounded w-20 mb-2" />
              <div className="h-5 bg-slate-200 rounded w-40 mb-3" />
              <div className="h-3 bg-slate-100 rounded w-full mb-1" />
              <div className="h-3 bg-slate-100 rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-navy-800">No medicines found</h3>
          <p className="text-xs text-navy-500 mt-1">Try a different drug name or category filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {results.map(med => {
            const isExpanded = expandedId === med.id;
            return (
              <div
                key={med.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden hover:shadow-card-hover transition-all"
              >
                {/* Card Header (always visible) */}
                <button
                  onClick={() => toggleExpand(med.id)}
                  className="w-full text-left p-5 flex items-start justify-between gap-4"
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="text-[11px] font-bold bg-brand-100 text-brand-800 px-2.5 py-0.5 rounded-full border border-brand-200">
                        {med.category}
                      </span>
                      <span className="text-[11px] text-navy-500 bg-slate-100 px-2 py-0.5 rounded-full">
                        {med.therapeuticClass}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-navy-900">{med.name}</h3>
                    <p className="text-xs text-navy-500 font-medium">{med.genericName}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {med.brandNames.slice(0, 4).map(brand => (
                        <span key={brand} className="text-[10px] bg-slate-100 text-navy-600 px-2 py-0.5 rounded-full font-medium">
                          {brand}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="shrink-0 flex flex-col items-center gap-1 text-navy-400">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    <span className="text-[9px] font-semibold">{isExpanded ? 'Less' : 'Details'}</span>
                  </div>
                </button>

                {/* Expanded Detail Section */}
                {isExpanded && (
                  <div className="px-5 pb-5 border-t border-slate-100 space-y-4 pt-4">
                    {/* General Uses */}
                    <section>
                      <h4 className="text-xs font-bold text-navy-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 text-brand-600" /> General Uses
                      </h4>
                      <ul className="space-y-1">
                        {med.generalUses.map((use, i) => (
                          <li key={i} className="text-xs text-navy-700 flex gap-2">
                            <span className="text-brand-500 shrink-0 mt-0.5">●</span>
                            {use}
                          </li>
                        ))}
                      </ul>
                    </section>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Precautions */}
                      <section>
                        <h4 className="text-xs font-bold text-navy-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-blue-600" /> Precautions
                        </h4>
                        <ul className="space-y-1">
                          {med.precautions.map((p, i) => (
                            <li key={i} className="text-xs text-navy-700 flex gap-2">
                              <span className="text-blue-400 shrink-0 mt-0.5">●</span>
                              {p}
                            </li>
                          ))}
                        </ul>
                      </section>

                      {/* Side Effects */}
                      <section>
                        <h4 className="text-xs font-bold text-navy-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Side Effects
                        </h4>
                        <div className="space-y-1.5">
                          <p className="text-[10px] font-semibold text-navy-500 uppercase">Common:</p>
                          <p className="text-xs text-navy-700">{med.sideEffects.common.join(' · ')}</p>
                          {med.sideEffects.serious.length > 0 && (
                            <>
                              <p className="text-[10px] font-semibold text-rose-600 uppercase mt-1.5">Serious:</p>
                              <ul className="space-y-1">
                                {med.sideEffects.serious.map((s, i) => (
                                  <li key={i} className="text-xs text-rose-800 flex gap-2">
                                    <span className="text-rose-500 shrink-0">●</span>
                                    {s}
                                  </li>
                                ))}
                              </ul>
                            </>
                          )}
                        </div>
                      </section>
                    </div>

                    {/* Warnings */}
                    {med.warnings.length > 0 && (
                      <section>
                        <h4 className="text-xs font-bold text-navy-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" /> Clinical Warnings
                        </h4>
                        <div className="space-y-2">
                          {med.warnings.map((w, i) => (
                            <div key={i} className={`text-xs p-3 rounded-xl border ${getWarningColor(w)}`}>
                              {w}
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* Storage & Interactions */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <section>
                        <h4 className="text-xs font-bold text-navy-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-teal-600" /> Storage
                        </h4>
                        <p className="text-xs text-navy-700 bg-teal-50 p-2.5 rounded-lg border border-teal-100">{med.storage}</p>
                      </section>
                      <section>
                        <h4 className="text-xs font-bold text-navy-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <RefreshCw className="w-3.5 h-3.5 text-purple-600" /> Known Interactions
                        </h4>
                        <div className="flex flex-wrap gap-1">
                          {med.interactions.map((item, i) => (
                            <span key={i} className="text-[11px] bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full border border-purple-100 font-medium">
                              {item}
                            </span>
                          ))}
                        </div>
                      </section>
                    </div>

                    {/* Pregnancy & Disclaimer */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {med.pregnancyCategory && (
                        <div className="text-xs bg-pink-50 border border-pink-200 p-3 rounded-xl text-pink-800">
                          <span className="font-bold">Pregnancy:</span> {med.pregnancyCategory}
                        </div>
                      )}
                      <div className="text-xs bg-slate-50 border border-slate-200 p-3 rounded-xl text-navy-600 italic">
                        <span className="font-bold">Disclaimer:</span> {med.disclaimer}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
