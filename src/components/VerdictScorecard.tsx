import React, { useMemo } from 'react';
import { Award, Zap, AlertTriangle, Clock, Sliders, CheckCircle2, TrendingUp, HelpCircle, Scale, Gavel } from 'lucide-react';
import { DecisionAnalysisResponse } from '../types/decision';

interface VerdictScorecardProps {
  analysis: DecisionAnalysisResponse;
  userWeights: Record<string, number>;
  onWeightChange: (criterionName: string, newWeight: number) => void;
  onResetWeights: () => void;
}

export const VerdictScorecard: React.FC<VerdictScorecardProps> = ({
  analysis,
  userWeights,
  onWeightChange,
  onResetWeights,
}) => {
  const { dilemmaSummary, optionsAnalysis, comparisonCriteria, tiebreakerVerdict } = analysis;

  // Calculate dynamic weighted scores across options
  const optionScores = useMemo(() => {
    const scores: Record<string, { totalWeightedScore: number; maxPossibleScore: number; percentage: number }> = {};

    optionsAnalysis.forEach((opt) => {
      let total = 0;
      let totalWeight = 0;

      comparisonCriteria.forEach((crit) => {
        const weight = userWeights[crit.name] ?? crit.defaultWeight ?? 3;
        const ratingObj = crit.ratings.find((r) => r.optionName.toLowerCase() === opt.optionName.toLowerCase());
        const score = ratingObj ? ratingObj.score : 5;
        total += score * weight;
        totalWeight += 10 * weight;
      });

      const percentage = totalWeight > 0 ? Math.round((total / totalWeight) * 100) : 0;
      scores[opt.optionName] = {
        totalWeightedScore: total,
        maxPossibleScore: totalWeight,
        percentage,
      };
    });

    return scores;
  }, [optionsAnalysis, comparisonCriteria, userWeights]);

  // Determine current calculated dynamic winner
  const calculatedWinner = useMemo(() => {
    let topName = tiebreakerVerdict.recommendedOption;
    let maxPct = -1;

    Object.entries(optionScores).forEach(([name, data]) => {
      if (data.percentage > maxPct) {
        maxPct = data.percentage;
        topName = name;
      }
    });

    return {
      name: topName,
      percentage: maxPct,
      isFlippedFromAI: topName.toLowerCase() !== tiebreakerVerdict.recommendedOption.toLowerCase(),
    };
  }, [optionScores, tiebreakerVerdict.recommendedOption]);

  return (
    <div className="space-y-6">
      {/* Dilemma Summary */}
      <div className="bg-[#0e1626] rounded-2xl border border-slate-800 p-6 shadow-md">
        <div className="flex items-center gap-2 text-xs font-bold font-judicial uppercase tracking-widest text-amber-400 mb-2">
          <Gavel className="w-3.5 h-3.5 text-amber-400" />
          <span>The Dilemma in Plain Terms</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="text-slate-200">Core Trade-off</span>
        </div>
        <p className="text-base sm:text-lg text-slate-100 font-medium leading-relaxed">
          "{dilemmaSummary}"
        </p>
      </div>

      {/* Primary Tiebreaker Verdict Card */}
      <div className="bg-[#0b1220] rounded-2xl p-6 sm:p-9 shadow-2xl border-2 border-amber-500/30 relative overflow-hidden">
        {/* Ambient atmospheric gold glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-amber-600/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-amber-500/20 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-amber-300 text-xs font-bold font-judicial uppercase tracking-widest mb-1.5">
              <Scale className="w-4 h-4 text-amber-400 stroke-[2.5] shrink-0" />
              <span>The Tiebreaker Verdict</span>
              <span className="text-amber-500/40">·</span>
              <span className="text-amber-200 font-medium">Confidence: {tiebreakerVerdict.confidenceLevel} ({tiebreakerVerdict.confidencePercentage}%)</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold font-judicial tracking-wide text-amber-100 mt-1">
              {calculatedWinner.name}
            </h3>
            {calculatedWinner.isFlippedFromAI && (
              <p className="text-xs text-amber-300 mt-1.5 font-medium">
                Note: Adjusting your priority weights shifted the winning choice from "{tiebreakerVerdict.recommendedOption}" to this option!
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-[#121c2e] border border-amber-500/30 rounded-xl px-5 py-3 text-center shadow-lg">
              <div className="text-[11px] text-amber-300 font-bold font-judicial uppercase tracking-wider">Overall Match</div>
              <div className="text-3xl font-extrabold font-mono text-amber-300 tabular-nums">
                {calculatedWinner.percentage}%
              </div>
            </div>
          </div>
        </div>

        {/* Key Dimensions Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 foldable-split-grid gap-6 mt-6 relative z-10">
          {/* The Crucial Tipping Point */}
          <div className="bg-[#101a2c]/80 border border-slate-700/80 rounded-xl p-5">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold font-judicial uppercase tracking-wider mb-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>The Main Reason (Tipping Point)</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-100 leading-relaxed font-medium">
              {tiebreakerVerdict.theCrucialTippingPoint}
            </p>
          </div>

          {/* What would flip it? */}
          <div className="bg-[#101a2c]/80 border border-slate-700/80 rounded-xl p-5">
            <div className="flex items-center gap-2 text-rose-300 text-xs font-bold font-judicial uppercase tracking-wider mb-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>What Would Flip This Decision?</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-100 leading-relaxed font-medium">
              {tiebreakerVerdict.whatWouldFlipTheDecision}
            </p>
          </div>
        </div>

        {/* Devil's Advocate & 24hr Next Step */}
        <div className="grid grid-cols-1 md:grid-cols-2 foldable-split-grid gap-6 mt-4 relative z-10">
          {/* Devil's Advocate Counterpoint */}
          <div className="bg-[#101a2c]/70 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center gap-2 text-amber-200 text-xs font-bold font-judicial uppercase tracking-wider mb-2">
              <HelpCircle className="w-4 h-4 text-amber-400" />
              <span>Devil's Advocate (Counter-Argument)</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
              {tiebreakerVerdict.devilsAdvocateCounterpoint}
            </p>
          </div>

          {/* 24-Hour Next Action */}
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-5">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold font-judicial uppercase tracking-wider mb-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Recommended Next Step (First 24 Hours)</span>
            </div>
            <p className="text-xs sm:text-sm text-amber-100 font-semibold leading-relaxed">
              {tiebreakerVerdict.immediateNextStep24Hours}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Weight Calibrator */}
      <div className="bg-[#0e1626] rounded-2xl border border-slate-800 p-6 sm:p-7 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-amber-300 font-judicial text-xs font-bold uppercase tracking-wider">
              <Sliders className="w-4 h-4 text-amber-400" />
              <span>Adjust Priorities Live</span>
            </div>
            <h4 className="text-lg font-bold font-judicial text-slate-100 mt-0.5">
              Customize What Matters Most To You
            </h4>
            <p className="text-xs text-slate-200 mt-0.5">
              Drag the sliders to give more or less weight to each factor. The winning choice updates immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetWeights}
            className="text-xs text-amber-400 hover:text-amber-300 underline self-start sm:self-auto font-medium"
          >
            Reset to Default Priorities
          </button>
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 foldable-split-grid gap-x-8 gap-y-5 mt-5">
          {comparisonCriteria.map((criterion, idx) => {
            const currentWeight = userWeights[criterion.name] ?? criterion.defaultWeight ?? 3;
            return (
              <div key={idx} className="space-y-1.5 bg-[#121c2e]/60 p-3.5 rounded-xl border border-slate-800/80">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-100 font-judicial">{criterion.name}</span>
                  <span className="font-mono text-amber-300 font-bold tabular-nums">
                    Weight: {currentWeight}x
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-slate-200 uppercase font-bold">Lesser</span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={currentWeight}
                    onChange={(e) => onWeightChange(criterion.name, parseInt(e.target.value, 10))}
                    className="w-full accent-amber-400 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
                  />
                  <span className="text-[10px] text-amber-400 uppercase font-bold">Paramount</span>
                </div>
                <p className="text-[11px] text-slate-200 leading-tight">
                  {criterion.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Live Option Score Bars */}
        <div className="mt-6 pt-5 border-t border-slate-800">
          <h5 className="text-xs font-bold font-judicial uppercase tracking-widest text-amber-400 mb-3">
            Live Score Comparison
          </h5>
          <div className="space-y-3.5">
            {optionsAnalysis.map((opt, i) => {
              const scoreData = optionScores[opt.optionName] || { percentage: 50 };
              const isLead = opt.optionName === calculatedWinner.name;
              return (
                <div key={i} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-semibold ${isLead ? 'text-amber-200 font-bold' : 'text-slate-200'}`}>
                      {opt.optionName} {isLead && <span className="text-amber-400 font-bold font-judicial ml-1.5">★ Top Choice</span>}
                    </span>
                    <span className="font-mono font-bold text-slate-100 tabular-nums">
                      {scoreData.percentage}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 rounded-full ${
                        isLead ? 'bg-gradient-to-r from-amber-400 to-amber-500 shadow-sm shadow-amber-400/50' : 'bg-slate-600'
                      }`}
                      style={{ width: `${scoreData.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Stress Test Scenarios */}
      <div className="bg-[#0e1626] rounded-2xl border border-slate-800 p-6 sm:p-7 shadow-md">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-amber-400" />
          <h4 className="text-lg font-bold font-judicial text-slate-100">
            "What If?" Scenarios (Stress Tests)
          </h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {tiebreakerVerdict.stressTestScenarios.map((scenario, index) => (
            <div
              key={index}
              className="bg-[#121c2e]/60 border border-slate-800 rounded-xl p-4 space-y-2 flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-bold font-judicial text-amber-300 tracking-wide block">
                  {scenario.title}
                </span>
                <p className="text-xs text-slate-100 mt-1 leading-relaxed">
                  {scenario.description}
                </p>
              </div>
              <div className="pt-2 border-t border-slate-800/80 mt-2">
                <span className="text-[10px] font-bold text-amber-400 block uppercase tracking-wider">
                  How It Affects Your Choice:
                </span>
                <p className="text-xs text-slate-100 font-medium mt-0.5 leading-snug">
                  {scenario.outcomeByOption}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
