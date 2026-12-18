import React, { useState } from 'react';
import { Shield, AlertCircle, Sparkles, AlertTriangle, ArrowRight, Gavel } from 'lucide-react';
import { OptionAnalysis } from '../types/decision';

interface SwotAnalysisViewProps {
  optionsAnalysis: OptionAnalysis[];
}

export const SwotAnalysisView: React.FC<SwotAnalysisViewProps> = ({ optionsAnalysis }) => {
  const [selectedOptionIndex, setSelectedOptionIndex] = useState(0);

  const currentOption = optionsAnalysis[selectedOptionIndex] || optionsAnalysis[0];

  if (!currentOption) return null;

  const { swot } = currentOption;

  return (
    <div className="space-y-6">
      {/* Option Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 bg-[#0e1626] p-4 rounded-2xl border border-slate-800 shadow-md">
        {optionsAnalysis.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => setSelectedOptionIndex(idx)}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap shrink-0 font-judicial ${
              selectedOptionIndex === idx
                ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                : 'bg-[#131d31] text-slate-300 hover:text-amber-200 border border-slate-700/80'
            }`}
          >
            Option {String.fromCharCode(65 + idx)}: {opt.optionName}
          </button>
        ))}
      </div>

      {/* SWOT Quadrant Container */}
      <div className="bg-[#0e1626] rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-xl space-y-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-amber-400 font-bold font-judicial uppercase tracking-wider">
            <Gavel className="w-3.5 h-3.5 text-amber-400" />
            <span>SWOT Framework</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>Strengths, Weaknesses, Opportunities & Threats</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold font-judicial text-slate-100 mt-1">
            SWOT Analysis: {currentOption.optionName}
          </h3>
        </div>

        {/* 2x2 Matrix Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 foldable-split-grid gap-6">
          {/* Strengths (Internal Positive) */}
          <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-emerald-500/20">
              <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs uppercase tracking-wider font-judicial">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Strengths</span>
              </div>
              <span className="text-[10px] text-emerald-400 font-semibold uppercase">Internal Advantages</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-100">
              {swot.strengths.map((str, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold mt-0.5">•</span>
                  <span className="leading-relaxed">{str}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses (Internal Negative) */}
          <div className="bg-amber-950/20 border border-amber-500/30 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-amber-500/20">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wider font-judicial">
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <span>Weaknesses</span>
              </div>
              <span className="text-[10px] text-amber-300 font-semibold uppercase">Internal Limitations</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-100">
              {swot.weaknesses.map((w, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold mt-0.5">•</span>
                  <span className="leading-relaxed">{w}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Opportunities (External Positive) */}
          <div className="bg-sky-950/20 border border-sky-500/30 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-sky-500/20">
              <div className="flex items-center gap-2 text-sky-300 font-bold text-xs uppercase tracking-wider font-judicial">
                <Sparkles className="w-4 h-4 text-sky-400" />
                <span>Opportunities</span>
              </div>
              <span className="text-[10px] text-sky-300 font-semibold uppercase">External Upside</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-100">
              {swot.opportunities.map((opp, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-sky-400 font-bold mt-0.5">•</span>
                  <span className="leading-relaxed">{opp}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Threats (External Negative) */}
          <div className="bg-rose-950/20 border border-rose-500/30 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-rose-500/20">
              <div className="flex items-center gap-2 text-rose-300 font-bold text-xs uppercase tracking-wider font-judicial">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                <span>Threats</span>
              </div>
              <span className="text-[10px] text-rose-300 font-semibold uppercase">External Risks</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-100">
              {swot.threats.map((thr, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-rose-400 font-bold mt-0.5">•</span>
                  <span className="leading-relaxed">{thr}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Strategic Advice Synthesis Callout */}
        <div className="mt-6 bg-[#090d16] border border-amber-500/30 rounded-xl p-5 sm:p-6 shadow-lg">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5 font-judicial">
            <ArrowRight className="w-4 h-4 text-amber-400" />
            <span>Strategic Advice & Action Plan for {currentOption.optionName}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-100 leading-relaxed font-medium">
            {swot.strategicAdvice}
          </p>
        </div>
      </div>
    </div>
  );
};
