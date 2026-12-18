import React, { useState } from 'react';
import { HelpCircle, Coins, Flame, Copy, Check, Printer, AlertOctagon, Sparkles, Loader2, Scale, Gavel } from 'lucide-react';
import { DecisionAnalysisResponse, DevilsAdvocateResult } from '../types/decision';

interface TiebreakerLabProps {
  analysis: DecisionAnalysisResponse;
  decisionTitle: string;
  customApiKey?: string;
  selectedModel?: string;
  onFreeLimitReached?: (msg?: string) => void;
  onSyncFreeUses?: (remaining: number) => void;
}

export const TiebreakerLab: React.FC<TiebreakerLabProps> = ({
  analysis,
  decisionTitle,
  customApiKey,
  selectedModel,
  onFreeLimitReached,
  onSyncFreeUses,
}) => {
  const { optionsAnalysis, tiebreakerVerdict, gutCheckPrompt } = analysis;

  // Coin Flip State
  const [coinFlipping, setCoinFlipping] = useState(false);
  const [coinResult, setCoinResult] = useState<string | null>(null);
  const [coinSide, setCoinSide] = useState<'heads' | 'tails'>('heads');

  // Devil's Advocate State
  const [devilsAdvocateResult, setDevilsAdvocateResult] = useState<DevilsAdvocateResult | null>(null);
  const [loadingDevilsAdvocate, setLoadingDevilsAdvocate] = useState(false);
  const [devilsAdvocateError, setDevilsAdvocateError] = useState<string | null>(null);

  // Copy Markdown State
  const [copied, setCopied] = useState(false);

  const optionA = optionsAnalysis[0]?.optionName || 'Option A';
  const optionB = optionsAnalysis[1]?.optionName || 'Option B';

  const handleFlipCoin = () => {
    if (coinFlipping) return;
    setCoinFlipping(true);
    setCoinResult(null);

    setTimeout(() => {
      const isHeads = Math.random() > 0.5;
      const winner = isHeads ? optionA : optionB;
      setCoinSide(isHeads ? 'heads' : 'tails');
      setCoinResult(winner);
      setCoinFlipping(false);
    }, 1200);
  };

  const handleRunDevilsAdvocate = async () => {
    setLoadingDevilsAdvocate(true);
    setDevilsAdvocateError(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const trimmedKey = customApiKey?.trim() || '';
      if (trimmedKey) {
        headers['x-gemini-api-key'] = trimmedKey;
        if (selectedModel) headers['x-gemini-model'] = selectedModel;
      }

      const res = await fetch('/api/devil-advocate', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          title: decisionTitle,
          chosenOption: tiebreakerVerdict.recommendedOption,
          alternativeOptions: optionsAnalysis
            .filter((o) => o.optionName !== tiebreakerVerdict.recommendedOption)
            .map((o) => o.optionName),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (
          res.status === 429 &&
          (data.code === 'WEEKLY_FREE_LIMIT_EXCEEDED' || data.isFreeLimitReached)
        ) {
          onFreeLimitReached?.(data.error);
          return;
        }
        setDevilsAdvocateError(
          data.error || 'Unable to run the Pre-Mortem test right now. Please try again.'
        );
        return;
      }

      if (typeof data.freeUsesRemaining === 'number' && !trimmedKey) {
        onSyncFreeUses?.(data.freeUsesRemaining);
      }
      setDevilsAdvocateResult(data);
    } catch (err) {
      console.error('Failed to run devils advocate:', err);
      setDevilsAdvocateError('Network error while running Pre-Mortem test. Please try again.');
    } finally {
      setLoadingDevilsAdvocate(false);
    }
  };

  const generateMarkdownReport = () => {
    let md = `# Court Docket Dossier: ${decisionTitle}\n\n`;
    md += `## Dilemma Tension\n${analysis.dilemmaSummary}\n\n`;
    md += `## The Bench's Verdict\n**Ruling:** ${tiebreakerVerdict.recommendedOption}\n`;
    md += `**Confidence:** ${tiebreakerVerdict.confidenceLevel} (${tiebreakerVerdict.confidencePercentage}%)\n`;
    md += `**Tipping Point:** ${tiebreakerVerdict.theCrucialTippingPoint}\n`;
    md += `**Reversal Trigger:** ${tiebreakerVerdict.whatWouldFlipTheDecision}\n`;
    md += `**24-Hour Next Step:** ${tiebreakerVerdict.immediateNextStep24Hours}\n\n`;

    md += `## Evidentiary Options Analysis\n`;
    optionsAnalysis.forEach((opt, idx) => {
      md += `\n### Path ${String.fromCharCode(65 + idx)}: ${opt.optionName}\n`;
      md += `*${opt.shortDescription}*\n\n`;
      md += `#### Affirmative Evidence (Pros)\n`;
      opt.pros.forEach((p) => {
        md += `- **[+${p.impactWeight}/5] ${p.point}** (${p.category}): ${p.explanation}\n`;
      });
      md += `\n#### Liabilities & Risks (Cons)\n`;
      opt.cons.forEach((c) => {
        md += `- **[-${c.impactWeight}/5] ${c.point}** (${c.category}): ${c.explanation}\n`;
        if (c.mitigationStrategy) {
          md += `  - *Mitigation:* ${c.mitigationStrategy}\n`;
        }
      });
      md += `\n#### Strategic SWOT Inquest\n`;
      md += `- **Strengths:** ${opt.swot.strengths.join('; ')}\n`;
      md += `- **Weaknesses:** ${opt.swot.weaknesses.join('; ')}\n`;
      md += `- **Opportunities:** ${opt.swot.opportunities.join('; ')}\n`;
      md += `- **Threats:** ${opt.swot.threats.join('; ')}\n`;
      md += `- **Strategic Canons:** ${opt.swot.strategicAdvice}\n`;
    });

    return md;
  };

  const handleCopyMarkdown = async () => {
    const md = generateMarkdownReport();
    await navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Psychological Gut Check Card */}
      <div className="bg-[#0e1626] rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-2 text-xs font-bold font-judicial uppercase tracking-widest text-amber-400 mb-2">
          <HelpCircle className="w-4 h-4 text-amber-400" />
          <span>Intuitive Gut Check</span>
        </div>
        <h3 className="text-xl font-bold font-judicial text-slate-100 mb-2">
          Your Gut-Check Question
        </h3>
        <p className="text-sm sm:text-base text-amber-100 leading-relaxed bg-[#121c2e] border border-amber-500/30 rounded-xl p-4 font-medium">
          "{gutCheckPrompt}"
        </p>

        {/* The Coin Toss Psychological Trick */}
        <div className="mt-8 pt-6 border-t border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-amber-400" />
                <h4 className="text-sm font-bold font-judicial text-slate-100">
                  The "Freud Coin Toss" Trick
                </h4>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">
                When you're stuck between two choices, flip a coin. Notice how you feel while it is spinning in the air or right when it lands—your true gut instinct usually flashes immediately.
              </p>
            </div>

            <button
              type="button"
              onClick={handleFlipCoin}
              disabled={coinFlipping}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 active:scale-95 disabled:opacity-50 rounded-xl shadow-md transition-all whitespace-nowrap self-start sm:self-auto font-judicial tracking-wide"
            >
              <Coins className={`w-4 h-4 ${coinFlipping ? 'animate-spin' : ''}`} />
              <span>{coinFlipping ? 'Coin In The Air...' : 'Flip The Gold Coin'}</span>
            </button>
          </div>

          {/* Interactive Coin Display */}
          <div className="mt-5 bg-[#090d16] border border-amber-500/20 rounded-xl p-6 text-center">
            <div className="flex flex-col items-center justify-center">
              <div
                className={`w-16 h-16 rounded-full border-4 border-amber-400 bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 text-slate-950 flex items-center justify-center font-extrabold font-judicial text-xl shadow-lg shadow-amber-500/20 transition-all duration-700 ${
                  coinFlipping ? 'rotate-[720deg] scale-110' : ''
                }`}
              >
                {coinFlipping ? '⚖' : coinSide === 'heads' ? 'A' : 'B'}
              </div>

              {coinFlipping && (
                <p className="text-xs font-semibold text-amber-300 mt-3 animate-pulse font-judicial">
                  Quick! While the coin spins in the air: which choice are you secretly hoping for?
                </p>
              )}

              {coinResult && !coinFlipping && (
                <div className="mt-3.5 space-y-1">
                  <div className="text-xs text-amber-300 uppercase font-bold font-judicial tracking-wider">
                    The Coin Landed On:
                  </div>
                  <div className="text-base font-extrabold font-judicial text-amber-200">
                    {coinResult}
                  </div>
                  <p className="text-xs text-slate-200 max-w-md mx-auto pt-1 font-normal">
                    Notice your immediate emotional reaction: Did you feel a quiet sense of relief, or a twinge of disappointment? If disappointed, your gut really wants the other option!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Devil's Advocate Section */}
      <div className="bg-[#0e1626] rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-rose-400 text-xs font-bold font-judicial uppercase tracking-wider mb-1">
              <Flame className="w-4 h-4" />
              <span>Stress-Test Your Decision</span>
            </div>
            <h3 className="text-xl font-bold font-judicial text-slate-100">
              The 12-Month "Pre-Mortem" & Devil's Advocate
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Imagine it's 12 months from now and the chosen option went wrong. What caused it, and how can you prevent it now?
            </p>
          </div>

          <button
            type="button"
            onClick={handleRunDevilsAdvocate}
            disabled={loadingDevilsAdvocate}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 active:scale-98 disabled:opacity-50 rounded-xl shadow-md transition-all whitespace-nowrap self-start sm:self-auto font-judicial tracking-wide"
          >
            {loadingDevilsAdvocate ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Simulating Risks...</span>
              </>
            ) : (
              <>
                <AlertOctagon className="w-3.5 h-3.5" />
                <span>Run Pre-Mortem Test</span>
              </>
            )}
          </button>
        </div>

        {devilsAdvocateError && (
          <div className="mt-4 bg-amber-950/40 border border-amber-500/40 text-amber-200 p-3.5 rounded-xl text-xs flex items-center justify-between gap-3">
            <span>{devilsAdvocateError}</span>
            <button
              type="button"
              onClick={() => setDevilsAdvocateError(null)}
              className="text-amber-400 underline font-semibold shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {devilsAdvocateResult ? (
          <div className="mt-6 space-y-6">
            {/* Pre-Mortem Story */}
            <div className="bg-rose-950/30 border border-rose-500/40 rounded-xl p-5">
              <div className="text-xs font-bold text-rose-300 uppercase tracking-widest mb-1.5 font-judicial">
                12-Month Post-Mortem Autopsy
              </div>
              <p className="text-xs sm:text-sm text-slate-100 leading-relaxed font-serif-court font-normal">
                {devilsAdvocateResult.preMortemStory}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 foldable-split-grid gap-6">
              {/* Hidden Failure Modes */}
              <div className="bg-[#121c2e]/70 border border-slate-800 rounded-xl p-5 space-y-2">
                <span className="text-xs font-bold font-judicial text-rose-300 uppercase tracking-wider block">
                  Hidden Vulnerabilities Ignored
                </span>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {devilsAdvocateResult.hiddenFailureModes.map((mode, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-rose-400 font-bold mt-0.5">•</span>
                      <span>{mode}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cognitive Biases */}
              <div className="bg-[#121c2e]/70 border border-slate-800 rounded-xl p-5 space-y-2">
                <span className="text-xs font-bold font-judicial text-amber-300 uppercase tracking-wider block">
                  Cognitive Biases Identified
                </span>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {devilsAdvocateResult.cognitiveBiasesIdentified.map((bias, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-amber-400 font-bold mt-0.5">•</span>
                      <span>{bias}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Survival Checklist */}
            <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-5">
              <span className="text-xs font-bold font-judicial text-emerald-300 uppercase tracking-wider block mb-2">
                Mandatory Safeguards To Implement
              </span>
              <ul className="space-y-1.5 text-xs text-slate-100 font-normal">
                {devilsAdvocateResult.survivalChecklist.map((check, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-400 font-bold">✓</span>
                    <span>{check}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="mt-4 text-center py-8 bg-[#090d16] border border-dashed border-slate-800 rounded-xl">
            <p className="text-xs text-slate-300 max-w-sm mx-auto">
              Execute the Pre-Mortem above to challenge the prevailing verdict against unvarnished reality and cognitive blind spots.
            </p>
          </div>
        )}
      </div>

      {/* Export & Dossier Actions */}
      <div className="bg-[#0b1220] border border-amber-500/30 rounded-2xl p-6 sm:p-7 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-base font-bold font-judicial text-amber-200">
            Export Court Docket Dossier
          </h4>
          <p className="text-xs text-slate-300 mt-0.5">
            Preserve your full hearing, evidence, and verdict to review with mentors or partners.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors whitespace-nowrap font-judicial tracking-wide"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Copied Dossier!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Markdown Docket</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-300 bg-[#121c2e] hover:bg-slate-800 border border-slate-700 rounded-xl transition-colors whitespace-nowrap font-judicial"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Dossier</span>
          </button>
        </div>
      </div>
    </div>
  );
};
