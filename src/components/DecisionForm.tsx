import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Sparkles, ArrowRight, Lightbulb, Compass, Loader2, RotateCcw, Split, Scale, Key } from 'lucide-react';
import { SuggestedCriteriaResult } from '../types/decision';

interface DecisionFormProps {
  initialTitle?: string;
  initialOptions?: string[];
  initialContext?: string;
  initialPriorities?: string;
  onSubmit: (data: {
    title: string;
    options: string[];
    context: string;
    userPriorities: string;
  }) => void;
  isLoading: boolean;
  onLoadTemplate: () => void;
  onClearForm?: () => void;
  customApiKey?: string;
  selectedModel?: string;
  freeUsesCount?: number;
  maxFreeUses?: number;
  onOpenKeyModal?: () => void;
  onFreeLimitReached?: (msg?: string) => void;
  onSyncFreeUses?: (remaining: number) => void;
}

export const DecisionForm: React.FC<DecisionFormProps> = ({
  initialTitle = '',
  initialOptions = ['', ''],
  initialContext = '',
  initialPriorities = '',
  onSubmit,
  isLoading,
  onLoadTemplate,
  onClearForm,
  customApiKey = '',
  selectedModel = 'gemini-3.1-flash-lite',
  freeUsesCount = 0,
  maxFreeUses = 3,
  onOpenKeyModal,
  onFreeLimitReached,
  onSyncFreeUses,
}) => {
  const [title, setTitle] = useState(initialTitle);
  const [options, setOptions] = useState<string[]>(
    initialOptions && initialOptions.length >= 2 ? initialOptions : ['', '']
  );
  const [context, setContext] = useState(initialContext);
  const [priorities, setPriorities] = useState(initialPriorities);

  // Suggestions state
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestedData, setSuggestedData] = useState<SuggestedCriteriaResult | null>(null);

  // Client validation warning
  const [clientValidationWarning, setClientValidationWarning] = useState<string | null>(null);

  useEffect(() => {
    setTitle(initialTitle);
  }, [initialTitle]);

  useEffect(() => {
    if (initialOptions && initialOptions.length >= 2) {
      setOptions(initialOptions);
    } else {
      setOptions(['', '']);
    }
  }, [initialOptions]);

  useEffect(() => {
    setContext(initialContext);
  }, [initialContext]);

  useEffect(() => {
    setPriorities(initialPriorities);
  }, [initialPriorities]);

  // Detect potential options from the title string (e.g. "X vs Y" or "X or Y")
  const detectedSplit = React.useMemo(() => {
    if (!title) return null;
    const vsMatch = title.split(/\s+(?:vs\.?|versus)\s+/i);
    if (vsMatch.length === 2 && vsMatch[0].trim() && vsMatch[1].trim()) {
      return [vsMatch[0].replace(/^(should\s+i|can\s+we)\s+/i, '').trim(), vsMatch[1].replace(/\?$/, '').trim()];
    }
    const orMatch = title.split(/\s+(?:or)\s+/i);
    if (orMatch.length === 2 && orMatch[0].trim() && orMatch[1].trim()) {
      return [orMatch[0].replace(/^(should\s+i|can\s+we)\s+/i, '').trim(), orMatch[1].replace(/\?$/, '').trim()];
    }
    return null;
  }, [title]);

  const handleApplyDetectedSplit = () => {
    if (detectedSplit && detectedSplit.length === 2) {
      setOptions([detectedSplit[0], detectedSplit[1]]);
    }
  };

  const handleAddOption = () => {
    if (options.length < 5) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    } else {
      const updated = [...options];
      updated[index] = '';
      setOptions(updated);
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const updated = [...options];
    updated[index] = value;
    setOptions(updated);
  };

  const handleAddAlternativeOption = (altTitle: string) => {
    const emptyIndex = options.findIndex((o) => !o.trim());
    if (emptyIndex !== -1) {
      const updated = [...options];
      updated[emptyIndex] = altTitle;
      setOptions(updated);
    } else if (options.length < 5) {
      setOptions([...options, altTitle]);
    }
  };

  const handleAddPriorityTag = (tag: string) => {
    if (!priorities.includes(tag)) {
      setPriorities(priorities ? `${priorities}, ${tag}` : tag);
    }
  };

  const handleClear = () => {
    setTitle('');
    setOptions(['', '']);
    setContext('');
    setPriorities('');
    setSuggestedData(null);
    setClientValidationWarning(null);
    if (onClearForm) onClearForm();
  };

  const handleSuggestCriteria = async () => {
    if (!title.trim()) return;
    setIsSuggesting(true);
    setClientValidationWarning(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const trimmedKey = customApiKey.trim();
      if (trimmedKey) {
        headers['x-gemini-api-key'] = trimmedKey;
        if (selectedModel) headers['x-gemini-model'] = selectedModel;
      }

      const res = await fetch('/api/suggest-criteria', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          title: title.trim(),
          context: context.trim(),
          options: options.filter((o) => o.trim()),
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
        if (data.isInvalidCustomKey) {
          onOpenKeyModal?.();
        }
        setClientValidationWarning(
          data.error || 'Unable to generate blind spots right now. Please try again.'
        );
        return;
      }

      if (typeof data.freeUsesRemaining === 'number' && !trimmedKey) {
        onSyncFreeUses?.(data.freeUsesRemaining);
      }
      setSuggestedData(data);
    } catch (err) {
      console.error('Failed to suggest criteria:', err);
      setClientValidationWarning('Network error while generating suggestions. Please try again.');
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();

    if (!cleanTitle) {
      setClientValidationWarning('Please enter a decision you need help choosing between.');
      return;
    }

    if (cleanTitle.length < 5 || cleanTitle.split(' ').length < 2) {
      setClientValidationWarning("Please enter a complete question or choice (e.g. 'Should I accept the new job offer or stay?' or 'Buy an electric car vs keep my gas car').");
      return;
    }

    setClientValidationWarning(null);
    const cleanOptions = options.map((o) => o.trim()).filter(Boolean);

    onSubmit({
      title: cleanTitle,
      options: cleanOptions,
      context: context.trim(),
      userPriorities: priorities.trim(),
    });
  };

  const commonPriorityBadges = [
    'Work-Life Balance',
    'Career Growth',
    'Financial Security',
    'Low Stress & Peace of Mind',
    'Minimizing Regret',
    'Family Time',
    'Freedom & Flexibility',
  ];

  const isFreeExhausted = freeUsesCount >= maxFreeUses && !customApiKey;

  return (
    <div className="bg-[#0e1626] rounded-2xl border border-slate-800 shadow-xl p-6 sm:p-8 relative overflow-hidden">
      {/* Subtle gold glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800 relative z-10">
        <div>
          <div className="flex items-center flex-wrap gap-2 text-xs font-bold font-judicial uppercase tracking-wider mb-1">
            <span className="flex items-center gap-1.5 text-amber-400">
              <Scale className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Decision Formulation</span>
            </span>
            <span className="text-slate-600">·</span>
            <button
              type="button"
              onClick={onOpenKeyModal}
              className="inline-flex items-center gap-1 text-[11px] font-mono lowercase text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-2 py-0.5 rounded transition-all tracking-normal"
              title="Click to view or switch AI model"
            >
              <span className="text-amber-400">⚡ model:</span>
              <span className="underline decoration-dotted">{selectedModel || 'gemini-3.1-flash-lite'}</span>
              <span className="text-[10px] text-amber-400/80 font-sans ml-0.5">({customApiKey ? 'custom' : 'free public'})</span>
            </button>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-judicial tracking-wide text-slate-100">
            What decision do you need help with?
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 mt-1">
            Enter the choice you're stuck between. The Great Tiebreaker will weigh pros, cons, trade-offs, and recommend the best path.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {(title || options.some((o) => o.trim()) || context) && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-rose-400 bg-slate-900 hover:bg-rose-950/40 border border-slate-700/80 rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}

          <button
            type="button"
            onClick={onLoadTemplate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-colors whitespace-nowrap font-judicial"
          >
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span>Load Sample Decision</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6 relative z-10">
        {/* Public Free Limit Exhausted Notice */}
        {isFreeExhausted && (
          <div className="bg-[#18110b] border-2 border-amber-500/50 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <Key className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-amber-300 text-sm sm:text-base font-judicial tracking-wide">
                  Public Free Limit Reached ({maxFreeUses}/{maxFreeUses} Tiebreaks Used)
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  To protect public server tokens from abuse, free preview sessions are limited to {maxFreeUses} tiebreaks. Enter your personal free Gemini API key below to unlock unlimited decision analysis and custom AI models!
                </p>
              </div>
            </div>
            {onOpenKeyModal && (
              <div className="flex items-center justify-end pt-1">
                <button
                  type="button"
                  onClick={onOpenKeyModal}
                  className="px-4 py-2 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-xl font-judicial shadow-sm transition-all flex items-center gap-2"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>Enter Free Gemini Key & Unlock Unlimited AI</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Client Validation Warning */}
        {clientValidationWarning && (
          <div className="bg-amber-950/30 border border-amber-500/40 text-amber-200 p-3.5 rounded-xl text-xs flex items-center justify-between">
            <span>{clientValidationWarning}</span>
            <button
              type="button"
              onClick={() => setClientValidationWarning(null)}
              className="text-amber-400 underline ml-3 font-semibold"
            >
              Okay
            </button>
          </div>
        )}

        {/* Decision Title */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="decision-title"
              className="block text-xs font-bold uppercase tracking-wider text-amber-300 font-judicial"
            >
              Your Decision Question <span className="text-amber-400">*</span>
            </label>
            {title.length > 5 && (
              <button
                type="button"
                onClick={handleSuggestCriteria}
                disabled={isSuggesting}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 hover:text-amber-300 disabled:opacity-50 transition-colors"
              >
                {isSuggesting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Thinking about blind spots...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Suggest blind spots & key factors</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="relative">
            <input
              id="decision-title"
              type="text"
              maxLength={300}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (clientValidationWarning) setClientValidationWarning(null);
              }}
              placeholder="e.g. Should I accept the senior job offer or stay at my current job? Or: Buy a house vs continue renting"
              className="w-full px-4 py-3 text-slate-100 bg-[#131d31] border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 text-sm sm:text-base placeholder:text-slate-400 transition-all shadow-inner"
              required
            />
          </div>

          {/* Smart detected split button if user types "X vs Y" or "X or Y" */}
          {detectedSplit && (
            <div className="mt-2.5 flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleApplyDetectedSplit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-colors"
              >
                <Split className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  Detected choices: "<strong>{detectedSplit[0]}</strong>" vs "<strong>{detectedSplit[1]}</strong>" · Click to auto-fill options
                </span>
              </button>
            </div>
          )}
        </div>

        {/* AI Suggested alternative paths popup/card */}
        {suggestedData && (
          <div className="bg-[#121c2e] border border-amber-500/30 rounded-xl p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider font-judicial">
                  Overlooked Choices & Middle Grounds
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSuggestedData(null)}
                className="text-xs text-amber-400 hover:text-amber-300 underline"
              >
                Dismiss
              </button>
            </div>

            {suggestedData.alternativePaths && suggestedData.alternativePaths.length > 0 && (
              <div>
                <p className="text-xs text-slate-200 mb-1.5 font-medium">
                  Have you thought about these creative middle-ground options?
                </p>
                <div className="space-y-1.5">
                  {suggestedData.alternativePaths.map((alt, idx) => (
                    <div
                      key={idx}
                      className="bg-[#0a101b] border border-slate-700/80 rounded-lg p-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-amber-200">{alt.title}: </span>
                        <span className="text-slate-200">{alt.rationale}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddAlternativeOption(alt.title)}
                        className="px-2.5 py-1 text-[11px] font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded whitespace-nowrap shrink-0 transition-colors"
                      >
                        + Add as Option
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {suggestedData.suggestedCriteria && (
              <div>
                <p className="text-xs text-slate-200 mb-1 font-medium">
                  Important factors to weigh for this decision:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestedData.suggestedCriteria.map((c, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleAddPriorityTag(c.name)}
                      className="text-xs bg-[#090d16] text-amber-200 border border-amber-500/30 px-2.5 py-0.5 rounded hover:bg-amber-500/20 transition-colors"
                    >
                      + {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Candidate Options */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-300 font-judicial">
                Your Choices / Options
              </label>
              <span className="text-[11px] text-slate-200">
                Type your choices below, or leave blank and our AI will automatically figure them out from your question.
              </span>
            </div>
            {options.length < 5 && (
              <button
                type="button"
                onClick={handleAddOption}
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200 transition-colors shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Choice</span>
              </button>
            )}
          </div>

          <div className="space-y-2.5 mt-2">
            {options.map((opt, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold font-judicial text-xs flex items-center justify-center shrink-0">
                  {String.fromCharCode(65 + index)}
                </div>
                <input
                  type="text"
                  maxLength={150}
                  value={opt}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  placeholder={`Choice ${String.fromCharCode(65 + index)} (e.g. ${
                    index === 0
                      ? 'Accept the new job offer ($145k + equity)'
                      : index === 1
                      ? 'Stay at current job ($130k + stability)'
                      : 'Third alternative choice'
                  })`}
                  className="flex-1 px-3.5 py-2.5 text-sm text-slate-100 bg-[#131d31] border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 placeholder:text-slate-400 transition-all shadow-inner"
                />
                {(options.length > 2 || opt) && (
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(index)}
                    aria-label={`Clear Choice ${String.fromCharCode(65 + index)}`}
                    className="p-2 text-slate-200 hover:text-rose-400 rounded-md hover:bg-rose-950/40 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Context & Constraints */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="context-input"
              className="block text-xs font-bold uppercase tracking-wider text-slate-100 mb-1.5 font-judicial"
            >
              Your Situation & Circumstances (Optional)
            </label>
            <textarea
              id="context-input"
              rows={3}
              maxLength={2000}
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="e.g. In my 30s with 2 kids, 9 months of emergency savings, want to avoid 70-hour workweeks..."
              className="w-full px-3.5 py-2 text-sm text-slate-100 bg-[#131d31] border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 placeholder:text-slate-400 transition-all resize-none shadow-inner"
            />
          </div>

          <div>
            <label
              htmlFor="priorities-input"
              className="block text-xs font-bold uppercase tracking-wider text-slate-100 mb-1.5 font-judicial"
            >
              What matters most to you? (Optional)
            </label>
            <textarea
              id="priorities-input"
              rows={2}
              maxLength={600}
              value={priorities}
              onChange={(e) => setPriorities(e.target.value)}
              placeholder="e.g. Long-term wealth, spending time with family, avoiding burnout..."
              className="w-full px-3.5 py-2 text-sm text-slate-100 bg-[#131d31] border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 placeholder:text-slate-400 transition-all resize-none shadow-inner"
            />
            {/* Quick priority tags */}
            <div className="mt-2 flex flex-wrap gap-1">
              {commonPriorityBadges.map((badge, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAddPriorityTag(badge)}
                  className="text-[11px] font-medium text-slate-100 hover:text-amber-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2 py-0.5 rounded transition-colors"
                >
                  + {badge}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-5 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-xs text-slate-200">
            Produces a full comparison: Weighted Pros & Cons, Comparison Table, SWOT Analysis, and The Tiebreaker Verdict.
          </p>

          <button
            type="submit"
            disabled={isLoading || !title.trim()}
            className="inline-flex items-center gap-2.5 px-7 py-3 text-sm font-extrabold text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl shadow-lg shadow-amber-500/10 active:scale-98 transition-all whitespace-nowrap font-judicial tracking-wide"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                <span>Weighing The Options...</span>
              </>
            ) : (
              <>
                <Scale className="w-4 h-4 stroke-[2.5]" />
                <span>Break The Tie</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
