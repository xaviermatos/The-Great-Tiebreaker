import React, { useState, useEffect } from 'react';
import { Key, Eye, EyeOff, Sparkles, ShieldAlert, ExternalLink, CheckCircle2, Cpu, RotateCcw, X, Zap, Lock, Loader2, AlertCircle } from 'lucide-react';

interface ApiKeySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  customApiKey: string;
  onSaveApiKey: (key: string) => void;
  selectedModel: string;
  onSelectModel: (model: string) => void;
  freeUsesCount: number;
  maxFreeUses: number;
}

export const ApiKeySettingsModal: React.FC<ApiKeySettingsModalProps> = ({
  isOpen,
  onClose,
  customApiKey,
  onSaveApiKey,
  selectedModel,
  onSelectModel,
  freeUsesCount,
  maxFreeUses,
}) => {
  const [inputKey, setInputKey] = useState(customApiKey);
  const [showKey, setShowKey] = useState(false);
  const [tempModel, setTempModel] = useState(selectedModel || 'gemini-3.1-flash-lite');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationStatus, setValidationStatus] = useState<{
    type: 'valid' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setInputKey(customApiKey);
      setTempModel(customApiKey.trim() ? selectedModel || 'gemini-3.1-flash-lite' : 'gemini-3.1-flash-lite');
      setSavedSuccess(false);
      setValidationStatus(null);
    }
  }, [isOpen, customApiKey, selectedModel]);

  if (!isOpen) return null;

  const remainingFree = Math.max(0, maxFreeUses - freeUsesCount);
  const isCustomActive = Boolean(customApiKey && customApiKey.trim().length >= 20);
  const hasTypedKey = inputKey.trim().length >= 20;

  const modelOptions = [
    {
      id: 'gemini-3.1-flash-lite',
      name: 'Gemini 3.1 Flash Lite',
      tag: 'Recommended · Ultra Fast',
      description: 'Lightning-fast responses with lowest latency and minimal token consumption.',
      icon: Zap,
    },
    {
      id: 'gemini-flash-latest',
      name: 'Gemini Flash Latest',
      tag: 'Balanced Speed',
      description: 'Standard fast release for quick, sharp decision analysis.',
      icon: Cpu,
    },
    {
      id: 'gemini-3.8-flash',
      name: 'Gemini 3.8 Flash',
      tag: 'High Performance',
      description: 'Deeper strategic reasoning, enhanced nuance, and detailed trade-off analysis.',
      icon: Sparkles,
    },
    {
      id: 'gemini-4-argon',
      name: 'Gemini 4 Argon',
      tag: 'Deep Cognitive Engine',
      description: 'Advanced reasoning engine for complex multi-variable life & career decisions.',
      icon: Sparkles,
    },
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedKey = inputKey.trim();
    onSaveApiKey(cleanedKey);
    onSelectModel(cleanedKey.length >= 20 ? tempModel : 'gemini-3.1-flash-lite');
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 800);
  };

  const handleClearKey = () => {
    setInputKey('');
    setTempModel('gemini-3.1-flash-lite');
    setValidationStatus(null);
    onSaveApiKey('');
  };

  const handleVerifyKey = async () => {
    const cleaned = inputKey.trim();
    if (cleaned.length < 20) {
      setValidationStatus({
        type: 'error',
        message: 'Please paste a valid Gemini API key before verifying.',
      });
      return;
    }

    setIsValidating(true);
    setValidationStatus(null);
    try {
      const res = await fetch('/api/validate-key', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-gemini-api-key': cleaned,
        },
        credentials: 'include',
        body: JSON.stringify({ apiKey: cleaned }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.valid) {
        setValidationStatus({
          type: 'valid',
          message: 'Key verified! Unlimited tiebreaks & all AI models are unlocked.',
        });
      } else {
        setValidationStatus({
          type: 'error',
          message: data.error || 'Could not verify this Gemini API key.',
        });
      }
    } catch {
      setValidationStatus({
        type: 'error',
        message: 'Network error while verifying key. Please try again.',
      });
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05080f]/80 backdrop-blur-md animate-in fade-in duration-200 foldable-modal-backdrop">
      <div 
        className="relative w-full max-w-xl bg-[#0e1626] border border-amber-500/30 rounded-3xl p-5 sm:p-8 shadow-2xl space-y-6 text-slate-100 max-h-[90vh] overflow-y-auto foldable-modal-panel"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background ambient gold glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-judicial tracking-wide text-amber-100">
                AI Token Protection & Key Settings
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Manage your API key & model selection for public usage
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Token Protection Explanation Card */}
        <div className="bg-[#121c2e] border border-amber-500/20 rounded-2xl p-4 space-y-2 text-xs text-slate-200 relative z-10">
          <div className="flex items-center gap-2 text-amber-400 font-bold font-judicial uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
            <span>LinkedIn Public Token Protection</span>
          </div>
          <p className="leading-relaxed">
            To prevent token abuse when sharing this app publicly, visitors receive <strong className="text-amber-200 font-bold">3 free tiebreaks per week</strong>.
          </p>
          <div className="flex items-center gap-2 pt-1 font-semibold">
            {isCustomActive ? (
              <span className="text-emerald-400 flex items-center gap-1.5 bg-emerald-950/60 border border-emerald-500/40 px-3 py-1 rounded-lg">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Custom Key Active · Unlimited Usage Unlocked
              </span>
            ) : (
              <span className="text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-lg">
                Public Weekly Tier: {remainingFree} of {maxFreeUses} Tiebreaks Remaining This Week
              </span>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6 relative z-10">
          {/* Step 1: Provide API key */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-300 font-judicial">
                Your Personal Gemini API Key
              </label>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 underline font-medium"
              >
                <span>Get Free Gemini Key</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <p className="text-[11px] text-slate-300">
              Get a 100% free Gemini API key in 10 seconds from Google AI Studio. Keys are stored locally in your browser and sent securely to process your decisions.
            </p>

            <div className="relative flex flex-col xs:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={inputKey}
                  onChange={(e) => {
                    setInputKey(e.target.value);
                    if (validationStatus) setValidationStatus(null);
                    if (e.target.value.trim().length < 20) {
                      setTempModel('gemini-3.1-flash-lite');
                    }
                  }}
                  placeholder="Paste AIzaSy... here for unlimited tiebreaks"
                  className="w-full px-4 py-3 pr-12 text-xs font-mono text-slate-100 bg-[#131d31] border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 placeholder:text-slate-500 shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-3 p-1 text-slate-400 hover:text-slate-200"
                  title={showKey ? 'Hide Key' : 'Show Key'}
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="button"
                onClick={handleVerifyKey}
                disabled={isValidating || inputKey.trim().length < 20}
                className="px-3.5 py-2 text-xs font-bold text-amber-200 bg-[#131d31] hover:bg-amber-500/15 border border-amber-500/30 disabled:opacity-40 rounded-xl transition-colors whitespace-nowrap flex items-center gap-1.5 font-judicial"
              >
                {isValidating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Checking...</span>
                  </>
                ) : (
                  <span>Verify Key</span>
                )}
              </button>
            </div>

            {validationStatus && (
              <div
                className={`text-[11px] px-3 py-2 rounded-xl border flex items-center gap-2 ${
                  validationStatus.type === 'valid'
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                    : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
                }`}
              >
                {validationStatus.type === 'valid' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-400" />
                )}
                <span>{validationStatus.message}</span>
              </div>
            )}

            {/* Quick explanation box */}
            <div className="bg-[#090d16] border border-amber-500/20 rounded-xl p-3 text-[11px] text-slate-300 space-y-1">
              <div className="font-bold text-amber-300 font-judicial flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>What is a Free Gemini API Key?</span>
              </div>
              <p className="leading-relaxed">
                Google provides a <strong>100% free API tier</strong> via <strong>Google AI Studio</strong> for personal projects. It grants up to 15 requests per minute with no credit card required.
              </p>
              <div className="pt-1 flex items-center justify-between">
                <span className="text-slate-400 text-[10px]">🔒 Stored locally in your browser only</span>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-400 hover:text-amber-300 underline font-semibold flex items-center gap-1"
                >
                  Get Your Free Key <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {inputKey && (
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-emerald-400 text-[11px] font-semibold">
                  {hasTypedKey
                    ? '✓ Custom key entered. Ready for unlimited decisions!'
                    : 'Paste your full Gemini API key (20+ chars) to unlock.'}
                </span>
                <button
                  type="button"
                  onClick={handleClearKey}
                  className="text-xs text-rose-400 hover:text-rose-300 underline inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Remove Custom Key</span>
                </button>
              </div>
            )}
          </div>

          {/* Step 2: Select AI Model */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-300 font-judicial">
                Select AI Engine / Model
              </label>
              {!hasTypedKey && (
                <span className="text-[10px] font-semibold text-amber-300/90 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded inline-flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5" />
                  Free Tier Locked to Flash Lite
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {modelOptions.map((model) => {
                const isLocked = !hasTypedKey && model.id !== 'gemini-3.1-flash-lite';
                const isSelected = (!hasTypedKey ? 'gemini-3.1-flash-lite' : tempModel) === model.id;
                const IconComponent = model.icon;
                return (
                  <button
                    key={model.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      if (!isLocked) setTempModel(model.id);
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 relative ${
                      isLocked
                        ? 'bg-[#0b111e] border-slate-800/80 text-slate-500 opacity-60 cursor-not-allowed'
                        : isSelected
                        ? 'bg-amber-500/10 border-amber-400 text-amber-100 shadow-md shadow-amber-500/10'
                        : 'bg-[#131d31] border-slate-800 text-slate-300 hover:border-slate-700 hover:text-slate-100'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-bold text-xs font-judicial text-amber-200">
                          {model.name}
                        </span>
                        {isLocked ? (
                          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        ) : (
                          <IconComponent className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20 inline-block mb-1.5">
                        {isLocked ? 'Custom Key Required' : model.tag}
                      </span>
                      <p className="text-[11px] text-slate-300 leading-snug">
                        {model.description}
                      </p>
                    </div>

                    {isSelected && (
                      <div className="flex items-center gap-1 text-[10px] font-bold text-amber-400 uppercase font-judicial mt-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Active Model</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-slate-300 hover:text-white order-2 sm:order-1"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-xl shadow-lg shadow-amber-500/10 font-judicial tracking-wide transition-all order-1 sm:order-2 flex items-center justify-center gap-2"
            >
              {savedSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-slate-950" />
                  <span>Settings Saved!</span>
                </>
              ) : (
                <>
                  <Key className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Save Key & AI Settings</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
