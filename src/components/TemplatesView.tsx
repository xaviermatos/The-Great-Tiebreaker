import React from 'react';
import { Compass, ArrowRight, Sparkles, Scale, Gavel } from 'lucide-react';
import { DECISION_TEMPLATES } from '../data/templates';
import { DecisionTemplate } from '../types/decision';

interface TemplatesViewProps {
  onSelectTemplate: (template: DecisionTemplate) => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({ onSelectTemplate }) => {
  return (
    <div className="space-y-6">
      <div className="bg-[#0e1626] rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400 mb-1 font-judicial">
          <Gavel className="w-4 h-4 text-amber-400" />
          <span>Established Precedents</span>
        </div>
        <h2 className="text-2xl font-bold tracking-wide text-slate-100 font-judicial">
          Historical Case Precedents
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
          Examine standard archetypal crossroads across careers, equity, estate, and life architecture before the high bench.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 foldable-split-grid gap-6">
        {DECISION_TEMPLATES.map((tmpl) => (
          <div
            key={tmpl.id}
            className="bg-[#0e1626] rounded-2xl border border-slate-800 p-6 shadow-md hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="text-[11px] text-amber-300 font-bold uppercase tracking-widest font-judicial">
                {tmpl.category}
              </div>
              <h3 className="text-base sm:text-lg font-bold font-judicial text-slate-100 leading-snug">
                {tmpl.title}
              </h3>
              <p className="text-xs text-slate-200 leading-relaxed font-serif-court font-normal">
                "{tmpl.context}"
              </p>

              <div className="space-y-2 pt-1">
                <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider block font-judicial">
                  Competing Paths At Issue:
                </span>
                {tmpl.options.map((opt, i) => (
                  <div
                    key={i}
                    className="text-xs text-slate-100 bg-[#131d31] border border-slate-700/80 rounded-xl px-3 py-2 font-medium"
                  >
                    <span className="font-bold text-amber-400 font-judicial mr-1.5">
                      Path {String.fromCharCode(65 + i)}:
                    </span>
                    {opt}
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-300 font-medium min-w-0">
                Criterion: <span className="text-slate-100 font-semibold">{tmpl.userPriorities.slice(0, 32)}...</span>
              </span>
              <button
                type="button"
                onClick={() => onSelectTemplate(tmpl)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-xl transition-all whitespace-nowrap font-judicial tracking-wide"
              >
                <span>Adopt Precedent</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
