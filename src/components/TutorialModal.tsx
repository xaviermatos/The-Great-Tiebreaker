import React, { useState } from 'react';
import { Sparkles, Scale, Sliders, Shield, BookOpen, Key, ArrowRight, ArrowLeft, CheckCircle2, Compass, HelpCircle, X, Gavel, Coins, AlertOctagon } from 'lucide-react';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadSample: () => void;
  onOpenKeyModal: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({
  isOpen,
  onClose,
  onLoadSample,
  onOpenKeyModal,
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const steps = [
    {
      title: "Welcome to The High Court of Decision Science",
      subtitle: "Break through tough life, career, and financial indecision in under 2 minutes.",
      badge: "Getting Started",
      icon: Scale,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-slate-200 leading-relaxed">
            When you're torn between two options, your brain gets trapped comparing fears against ambitions. <strong className="text-amber-300">The Great Tiebreaker</strong> applies weighted decision frameworks to score your trade-offs fairly and deliver a definitive verdict.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="bg-[#131d31] border border-amber-500/20 rounded-xl p-3 text-center">
              <Scale className="w-5 h-5 text-amber-400 mx-auto mb-1" />
              <div className="text-xs font-bold text-amber-200 font-judicial">1. Weighted Pros/Cons</div>
              <div className="text-[11px] text-slate-300">Impact scores 1 to 5</div>
            </div>
            <div className="bg-[#131d31] border border-amber-500/20 rounded-xl p-3 text-center">
              <Sliders className="w-5 h-5 text-amber-400 mx-auto mb-1" />
              <div className="text-xs font-bold text-amber-200 font-judicial">2. Live Priority Sliders</div>
              <div className="text-[11px] text-slate-300">Dynamic score calculation</div>
            </div>
            <div className="bg-[#131d31] border border-amber-500/20 rounded-xl p-3 text-center">
              <Shield className="w-5 h-5 text-amber-400 mx-auto mb-1" />
              <div className="text-xs font-bold text-amber-200 font-judicial">3. Pre-Mortem Stress Test</div>
              <div className="text-[11px] text-slate-300">Simulate 12-month risks</div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Step 1: State Your Decision Question",
      subtitle: "Enter the dilemma you're struggling to decide between.",
      badge: "Formulating Choices",
      icon: Gavel,
      content: (
        <div className="space-y-4">
          <div className="bg-[#131d31] border border-slate-700/80 rounded-xl p-4 space-y-2">
            <div className="text-xs font-bold font-judicial text-amber-300 uppercase tracking-wider">Example Inputs</div>
            <div className="text-xs text-slate-200 font-serif-court italic">
              "Should I accept the startup offer at $145k or stay at my stable corporate job?"
            </div>
            <div className="text-xs text-slate-200 font-serif-court italic">
              "Buy a condo in the city vs rent and invest the difference"
            </div>
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">
            💡 <strong className="text-amber-200 font-semibold">Pro-Tip:</strong> If you type "Choice A vs Choice B" in your question title, the engine automatically detects your choices and fills them in for you!
          </p>
        </div>
      ),
    },
    {
      title: "Step 2: Add Your Personal Context & Priorities",
      subtitle: "Make the verdict match your real life, not generic advice.",
      badge: "Personalization",
      icon: Compass,
      content: (
        <div className="space-y-3 text-xs text-slate-200">
          <p className="leading-relaxed">
            Generic pros and cons lists fail because they ignore your personal circumstances. By adding details like your savings, family needs, or stress tolerance, the AI tailors its evaluation to your exact goals.
          </p>
          <div className="bg-[#121c2e] border border-amber-500/30 rounded-xl p-3.5 space-y-2">
            <div className="font-bold text-amber-300 font-judicial">What Matters Most To You?</div>
            <div className="flex flex-wrap gap-1.5">
              {['Work-Life Balance', 'Career Growth', 'Financial Security', 'Low Stress', 'Minimizing Regret'].map((tag, idx) => (
                <span key={idx} className="bg-[#090d16] text-amber-200 border border-amber-500/30 px-2.5 py-1 rounded text-[11px] font-medium">
                  + {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Step 3: Explore The 5 Analysis Frameworks",
      subtitle: "Multi-angle evaluation from scorecards to SWOT matrices.",
      badge: "Deliberation",
      icon: BookOpen,
      content: (
        <div className="space-y-3 text-xs text-slate-200">
          <p className="leading-relaxed">
            Once submitted, click through the 5 analysis tabs at the top of your verdict:
          </p>
          <div className="space-y-2">
            <div className="bg-[#131d31] p-3 rounded-xl border border-slate-700/80">
              <strong className="text-amber-300 font-judicial block mb-0.5">🏆 The Verdict:</strong> Overall winner, confidence %, tipping point, and 24-hour recommended action.
            </div>
            <div className="bg-[#131d31] p-3 rounded-xl border border-slate-700/80">
              <strong className="text-emerald-300 font-judicial block mb-0.5">⚖️ Pros & Cons:</strong> Itemized list with impact multipliers (1 to 5) and risk mitigations.
            </div>
            <div className="bg-[#131d31] p-3 rounded-xl border border-slate-700/80">
              <strong className="text-sky-300 font-judicial block mb-0.5">📊 Side-by-Side Table:</strong> Rated 1-10 on decision criteria with live priority sliders.
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Step 4: Gut-Check & Pre-Mortem Risk Tests",
      subtitle: "Uncover subconscious desires and hidden failure modes.",
      badge: "Psychological Tools",
      icon: Coins,
      content: (
        <div className="space-y-3 text-xs text-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-[#131d31] border border-amber-500/30 rounded-xl p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-300 font-judicial">
                <Coins className="w-4 h-4 text-amber-400" />
                <span>Freud Coin Toss</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Flip the digital coin. Pay close attention to whether you feel secret relief or disappointment while it spins—that's your real gut feeling!
              </p>
            </div>
            <div className="bg-[#131d31] border border-rose-500/30 rounded-xl p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-rose-300 font-judicial">
                <AlertOctagon className="w-4 h-4 text-rose-400" />
                <span>12-Month Pre-Mortem</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Simulate a future scenario where your choice went wrong, identify cognitive biases, and generate immediate survival safeguards.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Step 5: Weekly Tokens & Custom Free API Keys",
      subtitle: "Enjoy 3 free weekly tiebreaks or unlock unlimited use with your own key.",
      badge: "Token Rules & Access",
      icon: Key,
      content: (
        <div className="space-y-3 text-xs text-slate-200">
          <div className="bg-[#121c2e] border border-amber-500/30 rounded-xl p-4 space-y-2">
            <div className="font-bold text-amber-300 font-judicial text-sm">
              ⚡ 3 Free Tiebreaks Per Week
            </div>
            <p className="leading-relaxed">
              To protect public server tokens from automated abuse on LinkedIn shares, each visitor receives <strong className="text-amber-200">3 free tiebreaks every 7 days</strong>.
            </p>
            <div className="pt-2 border-t border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <span className="text-[11px] text-slate-300 font-medium">
                Want unlimited tiebreaks right now?
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenKeyModal();
                }}
                className="px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg font-judicial tracking-wide"
              >
                Add Free Gemini API Key
              </button>
            </div>
          </div>
        </div>
      ),
    },
  ];

  const current = steps[currentStep];
  const StepIcon = current.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05080f]/85 backdrop-blur-md animate-in fade-in duration-200 foldable-modal-backdrop">
      <div 
        className="relative w-full max-w-2xl bg-[#0e1626] border border-amber-500/30 rounded-3xl p-5 sm:p-8 shadow-2xl space-y-6 text-slate-100 max-h-[90vh] overflow-y-auto foldable-modal-panel"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center font-bold shadow-md shrink-0">
              <StepIcon className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-amber-400 uppercase tracking-widest font-judicial">
                <span>Newcomer Walkthrough</span>
                <span className="text-slate-600">·</span>
                <span>Step {currentStep + 1} of {steps.length}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold font-judicial text-amber-100 mt-0.5">
                {current.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-xl transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Content */}
        <div className="relative z-10 space-y-4 min-h-[160px]">
          <p className="text-xs sm:text-sm text-amber-300/90 font-medium italic">
            {current.subtitle}
          </p>
          {current.content}
        </div>

        {/* Progress Bar & Navigation */}
        <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
          {/* Step dots */}
          <div className="flex items-center gap-1.5 order-2 sm:order-1">
            {steps.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStep(idx)}
                className={`h-2 rounded-full transition-all ${
                  currentStep === idx
                    ? 'w-6 bg-amber-400'
                    : 'w-2 bg-slate-700 hover:bg-slate-500'
                }`}
                title={`Go to Step ${idx + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end order-1 sm:order-2">
            <button
              type="button"
              disabled={currentStep === 0}
              onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
              className="px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed inline-flex items-center gap-1 font-judicial"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            {currentStep < steps.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep((prev) => Math.min(steps.length - 1, prev + 1))}
                className="px-5 py-2 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-xl font-judicial shadow-md transition-all inline-flex items-center gap-1.5"
              >
                <span>Next Step</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLoadSample();
                }}
                className="px-5 py-2 text-xs font-extrabold text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-xl font-judicial shadow-lg transition-all inline-flex items-center gap-1.5"
              >
                <Compass className="w-4 h-4" />
                <span>Try A Sample Decision Now</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
