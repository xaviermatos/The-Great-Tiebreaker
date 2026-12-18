import React from 'react';
import { Table, Award, CheckCircle, Info, Scale } from 'lucide-react';
import { ComparisonCriterion, OptionAnalysis } from '../types/decision';

interface ComparisonMatrixProps {
  criteria: ComparisonCriterion[];
  optionsAnalysis: OptionAnalysis[];
  userWeights: Record<string, number>;
}

export const ComparisonMatrix: React.FC<ComparisonMatrixProps> = ({
  criteria,
  optionsAnalysis,
  userWeights,
}) => {
  // Compute total weighted scores for each option
  const optionTotals: Record<string, { totalScore: number; maxScore: number; percentage: number }> = {};

  optionsAnalysis.forEach((opt) => {
    let total = 0;
    let max = 0;

    criteria.forEach((crit) => {
      const weight = userWeights[crit.name] ?? crit.defaultWeight ?? 3;
      const ratingObj = crit.ratings.find(
        (r) => r.optionName.toLowerCase() === opt.optionName.toLowerCase()
      );
      const score = ratingObj ? ratingObj.score : 5;
      total += score * weight;
      max += 10 * weight;
    });

    optionTotals[opt.optionName] = {
      totalScore: total,
      maxScore: max,
      percentage: max > 0 ? Math.round((total / max) * 100) : 0,
    };
  });

  return (
    <div className="bg-[#0e1626] rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
      <div className="p-6 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-judicial text-xs font-bold uppercase tracking-wider">
            <Scale className="w-4 h-4 text-amber-400 stroke-[2.5]" />
            <span>Comparison Matrix</span>
          </div>
          <h3 className="text-xl font-bold font-judicial text-slate-100 mt-1">
            Side-by-Side Comparison Table
          </h3>
          <p className="text-xs text-slate-300 mt-0.5">
            Each option scored from 1 to 10 on key decision factors, multiplied by your priority weights.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#090d16] border-b border-slate-800 text-xs font-bold text-amber-300 font-judicial uppercase tracking-wider">
              <th className="py-4 px-5 min-w-[220px]">Decision Factor / Criteria</th>
              <th className="py-4 px-3 w-24 text-center">Weight</th>
              {optionsAnalysis.map((opt, idx) => (
                <th key={idx} className="py-4 px-5 min-w-[220px]">
                  <div className="text-slate-100 font-bold normal-case text-sm font-judicial">
                    Option {String.fromCharCode(65 + idx)}
                  </div>
                  <div className="text-[11px] text-slate-300 truncate max-w-[220px] font-normal normal-case">
                    {opt.optionName}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-xs">
            {criteria.map((crit, rowIdx) => {
              const currentWeight = userWeights[crit.name] ?? crit.defaultWeight ?? 3;

              let maxRowScore = -1;
              crit.ratings.forEach((r) => {
                if (r.score > maxRowScore) maxRowScore = r.score;
              });

              return (
                <tr key={rowIdx} className="hover:bg-[#121c2e]/70 transition-colors">
                  {/* Criterion info */}
                  <td className="py-4 px-5">
                    <span className="font-bold font-judicial text-slate-100 block text-xs">
                      {crit.name}
                    </span>
                    <span className="text-[11px] text-slate-300 block mt-0.5 leading-snug">
                      {crit.description}
                    </span>
                  </td>

                  {/* Weight badge */}
                  <td className="py-4 px-3 text-center">
                    <span className="font-mono font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded text-xs tabular-nums">
                      {currentWeight}x
                    </span>
                  </td>

                  {/* Option cells */}
                  {optionsAnalysis.map((opt, colIdx) => {
                    const rating = crit.ratings.find(
                      (r) => r.optionName.toLowerCase() === opt.optionName.toLowerCase()
                    );
                    const score = rating ? rating.score : 5;
                    const isTopInRow = score === maxRowScore && maxRowScore > 0;

                    return (
                      <td key={colIdx} className="py-4 px-5 align-top">
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-slate-100 text-sm tabular-nums">
                              {score}/10
                            </span>
                            {isTopInRow && (
                              <span className="text-[10px] font-bold text-slate-950 bg-amber-400 px-1.5 py-0.2 rounded font-judicial tracking-wide">
                                Superior
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-mono text-amber-300 font-bold tabular-nums">
                            {(score * currentWeight)} pts
                          </span>
                        </div>

                        {/* Visual meter bar */}
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-1.5">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isTopInRow
                                ? 'bg-gradient-to-r from-amber-400 to-amber-500 shadow-xs shadow-amber-400/50'
                                : score >= 7
                                ? 'bg-emerald-500'
                                : 'bg-slate-600'
                            }`}
                            style={{ width: `${score * 10}%` }}
                          />
                        </div>

                        {/* Rationale snippet */}
                        {rating && (
                          <p className="text-[11px] text-slate-200 leading-snug">
                            {rating.rationale}
                          </p>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}

            {/* Total Row */}
            <tr className="bg-[#090d16] font-bold border-t-2 border-amber-500/30">
              <td className="py-5 px-5 text-amber-200 font-bold text-sm font-judicial uppercase tracking-wider">
                Total Weighted Judgment
              </td>
              <td className="py-5 px-3 text-center text-amber-400 font-mono text-xs">
                Σ
              </td>
              {optionsAnalysis.map((opt, idx) => {
                const total = optionTotals[opt.optionName] || { totalScore: 0, percentage: 0 };
                return (
                  <td key={idx} className="py-5 px-5">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-base font-extrabold text-amber-300 tabular-nums">
                        {total.totalScore} pts
                      </span>
                      <span className="font-mono text-xs text-amber-400/90 font-bold tabular-nums">
                        ({total.percentage}%)
                      </span>
                    </div>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
