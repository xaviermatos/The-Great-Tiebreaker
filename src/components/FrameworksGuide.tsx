import React from 'react';
import { Layers, CheckCircle, Scale, Table, Shield, Sparkles, Gavel } from 'lucide-react';

export const FrameworksGuide: React.FC = () => {
  return (
    <div id="frameworks-guide" className="bg-[#0e1626] rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-xl space-y-6">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400 font-judicial">
        <Gavel className="w-4 h-4 text-amber-400" />
        <span>How The Great Tiebreaker Works</span>
      </div>
      <div>
        <h3 className="text-xl sm:text-2xl font-bold font-judicial text-slate-100">
          Breaking Down Tough Choices Made Simple
        </h3>
        <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-3xl leading-relaxed">
          When you can't decide between two options, it's usually because your brain is comparing fears against ambitions. The Great Tiebreaker brings clarity through three time-tested decision frameworks.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        <div className="bg-[#131d31]/80 border border-slate-800 rounded-xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-sm font-judicial">
            <Scale className="w-4 h-4 text-emerald-400 stroke-[2.5]" />
            <span>1. Weighted Pros & Cons</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Standard lists treat small perks the same as huge risks. We give each point an impact weight (1 to 5) so you can easily see which side truly carries more weight.
          </p>
        </div>

        <div className="bg-[#131d31]/80 border border-slate-800 rounded-xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-sm font-judicial">
            <Table className="w-4 h-4 text-amber-400" />
            <span>2. Comparison Table</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Rates each choice from 1 to 10 on things like Financial Security, Career Growth, Stress, and Freedom. Adjust the sliders to see what wins based on what you care about most.
          </p>
        </div>

        <div className="bg-[#131d31]/80 border border-slate-800 rounded-xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-sm font-judicial">
            <Shield className="w-4 h-4 text-sky-400" />
            <span>3. SWOT Analysis</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Breaks down internal Strengths & Weaknesses alongside external Opportunities & Threats, giving you a clear game plan for whichever choice you make.
          </p>
        </div>
      </div>
    </div>
  );
};
