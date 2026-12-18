import React, { useState, useEffect, useMemo } from 'react';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { auth, googleProvider } from './lib/firebase';
import {
  subscribeUserDecisions,
  saveDecisionToCloud,
  updateDecisionInCloud,
  deleteDecisionFromCloud,
  transferLocalDecisionsToCloud,
  sanitizeAnalysisForFirestore,
} from './services/decisionCloudService';
import { Header } from './components/Header';
import { DecisionForm } from './components/DecisionForm';
import { VerdictScorecard } from './components/VerdictScorecard';
import { ProsConsView } from './components/ProsConsView';
import { ComparisonMatrix } from './components/ComparisonMatrix';
import { SwotAnalysisView } from './components/SwotAnalysisView';
import { TiebreakerLab } from './components/TiebreakerLab';
import { DecisionJournal } from './components/DecisionJournal';
import { TemplatesView } from './components/TemplatesView';
import { FrameworksGuide } from './components/FrameworksGuide';
import { ApiKeySettingsModal } from './components/ApiKeySettingsModal';
import { TutorialModal } from './components/TutorialModal';
import { AdminAnalyticsModal } from './components/AdminAnalyticsModal';
import { logVisitEvent, logDecisionRunEvent, getOrCreateSessionId } from './services/analyticsService';
import {
  DecisionAnalysisResponse,
  SavedDecision,
  DecisionTemplate,
  ProItem,
  ConItem,
} from './types/decision';
import {
  Award,
  Scale,
  Table,
  Shield,
  FlaskConical,
  Edit2,
  AlertCircle,
  Gavel,
  Key,
  BookOpen,
  BarChart3,
  CloudUpload,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

const STORAGE_KEY = 'great_tiebreaker_saved_v1';
const KEY_STORAGE = 'great_tiebreaker_custom_key_v1';
const MODEL_STORAGE = 'great_tiebreaker_custom_model_v1';
const USAGE_STORAGE = 'great_tiebreaker_free_uses_v1';
const MAX_FREE_USES = 3;

export default function App() {
  const [activeNav, setActiveNav] = useState<'studio' | 'journal' | 'templates'>('studio');
  const [activeAnalysisTab, setActiveAnalysisTab] = useState<'verdict' | 'proscons' | 'matrix' | 'swot' | 'lab'>('verdict');

  // Decision inputs
  const [title, setTitle] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [context, setContext] = useState('');
  const [userPriorities, setUserPriorities] = useState('');

  // Analysis and results
  const [analysis, setAnalysis] = useState<DecisionAnalysisResponse | null>(null);
  const [userWeights, setUserWeights] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [decisionError, setDecisionError] = useState<{
    message: string;
    suggestion?: string;
  } | null>(null);

  // Custom API key & token protection state
  const [customApiKey, setCustomApiKey] = useState<string>(() => {
    try { return localStorage.getItem(KEY_STORAGE) || ''; } catch { return ''; }
  });
  const [selectedModel, setSelectedModel] = useState<string>(() => {
    try { return localStorage.getItem(MODEL_STORAGE) || 'gemini-3.1-flash-lite'; } catch { return 'gemini-3.1-flash-lite'; }
  });
  const [freeUsesCount, setFreeUsesCount] = useState<number>(() => {
    try {
      const stored = localStorage.getItem(USAGE_STORAGE);
      return stored ? parseInt(stored, 10) : 0;
    } catch { return 0; }
  });
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [isTutorialModalOpen, setIsTutorialModalOpen] = useState(false);
  const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false);
  const [quotaSwitchSuggestion, setQuotaSwitchSuggestion] = useState<{
    attemptedModel: string;
    suggestedModel: string;
    message: string;
    pendingFormData?: {
      title: string;
      options: string[];
      context: string;
      userPriorities: string;
    };
  } | null>(null);
  const sessionId = useMemo(() => getOrCreateSessionId(), []);

  // Log visit telemetry & sync real server-enforced quota on mount
  useEffect(() => {
    logVisitEvent(sessionId);
    fetch('/api/quota-status', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.usedCount === 'number') {
          setFreeUsesCount(data.usedCount);
          try { localStorage.setItem(USAGE_STORAGE, String(data.usedCount)); } catch {}
        }
      })
      .catch(() => {});
  }, [sessionId]);

  const handleSaveApiKey = (key: string) => {
    setCustomApiKey(key);
    try { localStorage.setItem(KEY_STORAGE, key); } catch {}
    if (!key) {
      setSelectedModel('gemini-3.1-flash-lite');
      try { localStorage.setItem(MODEL_STORAGE, 'gemini-3.1-flash-lite'); } catch {}
    }
  };

  const handleSelectModel = (model: string) => {
    setSelectedModel(model);
    try { localStorage.setItem(MODEL_STORAGE, model); } catch {}
  };

  const handleFreeLimitReached = (msg?: string) => {
    setFreeUsesCount(MAX_FREE_USES);
    try { localStorage.setItem(USAGE_STORAGE, String(MAX_FREE_USES)); } catch {}
    setIsKeyModalOpen(true);
    setError(
      msg ||
        "You've reached the 3 free public tiebreaks for this 7-day period! Enter your personal free Gemini API key to continue with unlimited AI analyses."
    );
  };

  const handleSyncFreeUsesRemaining = (remaining: number) => {
    if (!customApiKey && Number.isFinite(remaining)) {
      const used = Math.max(0, MAX_FREE_USES - remaining);
      setFreeUsesCount(used);
      try { localStorage.setItem(USAGE_STORAGE, String(used)); } catch {}
    }
  };

  const handleConfirmSwitchModel = (newModel: string) => {
    handleSelectModel(newModel);
    const pendingData = quotaSwitchSuggestion?.pendingFormData;
    setQuotaSwitchSuggestion(null);
    setError(null);
    if (pendingData) {
      handleAnalyze(pendingData, newModel);
    }
  };

  // Auth & Cloud Sync state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [localDecisions, setLocalDecisions] = useState<SavedDecision[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [cloudDecisions, setCloudDecisions] = useState<SavedDecision[]>([]);
  const [isTransferringLocal, setIsTransferringLocal] = useState(false);
  const [transferBannerDismissed, setTransferBannerDismissed] = useState(false);
  const [transferSuccessMessage, setTransferSuccessMessage] = useState<string | null>(null);

  const savedDecisions = currentUser ? cloudDecisions : localDecisions;
  const [currentSavedId, setCurrentSavedId] = useState<string | null>(null);

  const persistLocalDecisions = (updated: SavedDecision[]) => {
    setLocalDecisions(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to save to localStorage:', e);
    }
  };

  // Monitor Firebase Auth state & subscribe to private Firestore decisions when signed in
  useEffect(() => {
    let unsubFirestore: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);

      if (unsubFirestore) {
        unsubFirestore();
        unsubFirestore = null;
      }

      if (user) {
        setTransferBannerDismissed(false);
        unsubFirestore = subscribeUserDecisions(
          user.uid,
          (decisions) => {
            setCloudDecisions(decisions);
          },
          (err) => {
            console.warn('Cloud sync warning:', err.message);
          }
        );
      } else {
        setCloudDecisions([]);
        try {
          const stored = localStorage.getItem(STORAGE_KEY);
          setLocalDecisions(stored ? JSON.parse(stored) : []);
        } catch {
          setLocalDecisions([]);
        }
      }
    });

    return () => {
      unsubAuth();
      if (unsubFirestore) unsubFirestore();
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setError('Unable to complete Google Sign-In. Please allow popups and try again.');
      }
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await signOut(auth);
      setTransferSuccessMessage(null);
    } catch {
      setError('Unable to sign out cleanly. Please refresh and try again.');
    }
  };

  const handleTransferLocalToCloud = async () => {
    if (!currentUser || localDecisions.length === 0 || isTransferringLocal) return;
    setIsTransferringLocal(true);
    setError(null);
    try {
      const existingIds = new Set(cloudDecisions.map((d) => d.id));
      const count = await transferLocalDecisionsToCloud(
        currentUser.uid,
        localDecisions,
        existingIds
      );
      persistLocalDecisions([]);
      setTransferSuccessMessage(
        count > 0
          ? `Transferred ${count} local decision${count === 1 ? '' : 's'} to your private Cloud Firestore account.`
          : 'Your local decisions were already synced in Cloud Firestore. Cleared local duplicates.'
      );
      setTimeout(() => setTransferSuccessMessage(null), 6000);
    } catch (err: any) {
      console.error('Transfer failed:', err);
      setError('Failed to transfer local decisions to Cloud Firestore. Your local copies are still safe.');
    } finally {
      setIsTransferringLocal(false);
    }
  };

  const handleAnalyze = async (
    formData: {
      title: string;
      options: string[];
      context: string;
      userPriorities: string;
    },
    overrideModel?: string
  ) => {
    setIsLoading(true);
    setError(null);
    setDecisionError(null);
    setQuotaSwitchSuggestion(null);
    setTitle(formData.title);
    setOptions(formData.options);
    setContext(formData.context);
    setUserPriorities(formData.userPriorities);

    const effectiveModel = customApiKey.trim()
      ? overrideModel || selectedModel
      : 'gemini-3.1-flash-lite';

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (customApiKey.trim()) {
        headers['x-gemini-api-key'] = customApiKey.trim();
        if (effectiveModel) {
          headers['x-gemini-model'] = effectiveModel;
        }
      }

      const res = await fetch('/api/analyze-decision', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (
          res.status === 429 &&
          (data.code === 'WEEKLY_FREE_LIMIT_EXCEEDED' || data.isFreeLimitReached)
        ) {
          handleFreeLimitReached(data.error);
          return;
        }

        if (data.isInvalidCustomKey) {
          setIsKeyModalOpen(true);
          setError(data.error || 'The custom Gemini API key provided is invalid. Please check your key in settings.');
          return;
        }

        // Custom Key Quota Exhausted on specific model -> ask for verification to switch
        if (data.isCustomKeyQuota && data.suggestedModel) {
          setQuotaSwitchSuggestion({
            attemptedModel: data.attemptedModel || effectiveModel,
            suggestedModel: data.suggestedModel,
            message:
              data.error ||
              `Your Gemini API key has exhausted its rate limit on ${data.attemptedModel || effectiveModel}.`,
            pendingFormData: formData,
          });
          return;
        }

        if (data.isDecisionError) {
          setDecisionError({
            message: data.error || 'Please enter a decision with two or more options to tiebreak.',
            suggestion: data.suggestion,
          });
          return;
        }

        const errorMsg = data.error || 'Failed to analyze decision.';
        throw new Error(errorMsg);
      }

      if (data.freeUsesRemaining !== undefined && !customApiKey) {
        handleSyncFreeUsesRemaining(data.freeUsesRemaining);
      }

      const result: DecisionAnalysisResponse = sanitizeAnalysisForFirestore(data);
      setAnalysis(result);

      // Log decision run telemetry to Firestore
      logDecisionRunEvent(sessionId, data.modelUsed || effectiveModel, Boolean(customApiKey), formData.title);
      const evaluatedOptions = result.optionsAnalysis.map((o) => o.optionName);
      setOptions(evaluatedOptions);
      setActiveAnalysisTab('verdict');

      // Initialize user weights from default weights
      const initialWeights: Record<string, number> = {};
      result.comparisonCriteria.forEach((crit) => {
        initialWeights[crit.name] = crit.defaultWeight || 3;
      });
      setUserWeights(initialWeights);

      // Auto-save to Cloud Firestore (if signed in) or localStorage (if guest)
      const newSavedDecision: SavedDecision = {
        id: `decision-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        title: formData.title,
        options: evaluatedOptions,
        context: formData.context,
        userPriorities: formData.userPriorities,
        status: 'Pending',
        analysis: result,
      };

      if (currentUser) {
        try {
          await saveDecisionToCloud(currentUser.uid, newSavedDecision);
        } catch (cloudErr) {
          console.warn('Cloud save failed, falling back locally:', cloudErr);
          persistLocalDecisions([newSavedDecision, ...localDecisions]);
        }
      } else {
        persistLocalDecisions([newSavedDecision, ...localDecisions]);
      }
      setCurrentSavedId(newSavedDecision.id);

      // Immediately scroll to top of page so user knows verdict is complete
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('Analysis error:', err);
      setError(err.message || 'An unexpected error occurred while analyzing the dilemma.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWeightChange = (criterionName: string, newWeight: number) => {
    setUserWeights((prev) => ({
      ...prev,
      [criterionName]: newWeight,
    }));
  };

  const handleResetWeights = () => {
    if (!analysis) return;
    const initialWeights: Record<string, number> = {};
    analysis.comparisonCriteria.forEach((crit) => {
      initialWeights[crit.name] = crit.defaultWeight || 3;
    });
    setUserWeights(initialWeights);
  };

  const handleAddCustomItem = (
    optionIndex: number,
    type: 'pro' | 'con',
    item: ProItem | ConItem
  ) => {
    if (!analysis) return;
    const updatedOptions = [...analysis.optionsAnalysis];
    const target = { ...updatedOptions[optionIndex] };

    if (type === 'pro') {
      target.customPros = [...(target.customPros || []), item as ProItem];
    } else {
      target.customCons = [...(target.customCons || []), item as ConItem];
    }

    updatedOptions[optionIndex] = target;
    const updatedAnalysis = { ...analysis, optionsAnalysis: updatedOptions };
    setAnalysis(updatedAnalysis);

    if (currentSavedId) {
      if (currentUser) {
        updateDecisionInCloud(currentUser.uid, currentSavedId, { analysis: updatedAnalysis }).catch((e) =>
          console.warn('Failed to update custom item in cloud:', e)
        );
      } else {
        const updatedSaved = localDecisions.map((d) =>
          d.id === currentSavedId ? { ...d, analysis: updatedAnalysis } : d
        );
        persistLocalDecisions(updatedSaved);
      }
    }
  };

  const handleRemoveCustomItem = (
    optionIndex: number,
    type: 'pro' | 'con',
    itemId: string
  ) => {
    if (!analysis) return;
    const updatedOptions = [...analysis.optionsAnalysis];
    const target = { ...updatedOptions[optionIndex] };

    if (type === 'pro') {
      target.customPros = (target.customPros || []).filter((p) => p.id !== itemId);
    } else {
      target.customCons = (target.customCons || []).filter((c) => c.id !== itemId);
    }

    updatedOptions[optionIndex] = target;
    const updatedAnalysis = { ...analysis, optionsAnalysis: updatedOptions };
    setAnalysis(updatedAnalysis);

    if (currentSavedId) {
      if (currentUser) {
        updateDecisionInCloud(currentUser.uid, currentSavedId, { analysis: updatedAnalysis }).catch((e) =>
          console.warn('Failed to remove custom item in cloud:', e)
        );
      } else {
        const updatedSaved = localDecisions.map((d) =>
          d.id === currentSavedId ? { ...d, analysis: updatedAnalysis } : d
        );
        persistLocalDecisions(updatedSaved);
      }
    }
  };

  const handleSelectTemplate = (template: DecisionTemplate) => {
    setTitle(template.title);
    setOptions(template.options);
    setContext(template.context);
    setUserPriorities(template.userPriorities);
    setAnalysis(null);
    setActiveNav('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSavedDecision = (decision: SavedDecision) => {
    setTitle(decision.title);
    setOptions(decision.options);
    setContext(decision.context || '');
    setUserPriorities(decision.userPriorities || '');
    setAnalysis(decision.analysis);
    setCurrentSavedId(decision.id);

    const initialWeights: Record<string, number> = {};
    decision.analysis.comparisonCriteria.forEach((crit) => {
      initialWeights[crit.name] = crit.defaultWeight || 3;
    });
    setUserWeights(initialWeights);

    setActiveNav('studio');
    setActiveAnalysisTab('verdict');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteDecision = async (id: string) => {
    if (currentUser) {
      try {
        await deleteDecisionFromCloud(currentUser.uid, id);
      } catch (err) {
        console.error('Failed to delete cloud decision:', err);
        setError('Unable to delete this decision from Cloud Firestore.');
        return;
      }
    } else {
      const updated = localDecisions.filter((d) => d.id !== id);
      persistLocalDecisions(updated);
    }
    if (currentSavedId === id) {
      setCurrentSavedId(null);
    }
  };

  const handleUpdateStatus = async (
    id: string,
    status: 'Pending' | 'Decided',
    chosenOption?: string,
    notes?: string
  ) => {
    if (currentUser) {
      try {
        await updateDecisionInCloud(currentUser.uid, id, {
          status,
          chosenOption,
          decisionNotes: notes,
        });
      } catch (err) {
        console.error('Failed to update cloud decision:', err);
        setError('Unable to save your ruling update to Cloud Firestore.');
      }
    } else {
      const updated = localDecisions.map((d) =>
        d.id === id
          ? {
              ...d,
              status,
              chosenOption: chosenOption || d.chosenOption,
              decisionNotes: notes !== undefined ? notes : d.decisionNotes,
              updatedAt: new Date().toISOString(),
            }
          : d
      );
      persistLocalDecisions(updated);
    }
  };

  const handleStartNewDecision = () => {
    setTitle('');
    setOptions(['', '']);
    setContext('');
    setUserPriorities('');
    setAnalysis(null);
    setDecisionError(null);
    setCurrentSavedId(null);
    setActiveNav('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col font-sans">
      {/* Top Bar Contract Navigation */}
      <Header
        activeTab={activeNav}
        onSelectTab={setActiveNav}
        onNewDecision={handleStartNewDecision}
        savedCount={savedDecisions.length}
        customApiKey={customApiKey}
        freeUsesCount={freeUsesCount}
        maxFreeUses={MAX_FREE_USES}
        onOpenKeyModal={() => setIsKeyModalOpen(true)}
        onOpenTutorial={() => setIsTutorialModalOpen(true)}
        user={currentUser}
        authLoading={authLoading}
        onSignIn={handleGoogleSignIn}
        onSignOut={handleGoogleSignOut}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto safe-area-x py-6 sm:py-8 space-y-8">
        {/* Local-to-Cloud Transfer Banner */}
        {currentUser && localDecisions.length > 0 && !transferBannerDismissed && (
          <div className="bg-[#121c2e] border-2 border-amber-500/50 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <CloudUpload className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-amber-200 font-judicial">
                  Transfer {localDecisions.length} Locally Saved Decision{localDecisions.length === 1 ? '' : 's'} to Cloud?
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  You saved {localDecisions.length} decision{localDecisions.length === 1 ? '' : 's'} in this browser before signing in. Move them into your private Cloud Firestore account so you can access them from any device.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={handleTransferLocalToCloud}
                disabled={isTransferringLocal}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 disabled:opacity-50 rounded-xl font-judicial shadow-sm transition-all"
              >
                {isTransferringLocal ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Transferring...</span>
                  </>
                ) : (
                  <>
                    <CloudUpload className="w-3.5 h-3.5" />
                    <span>Transfer to Cloud</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setTransferBannerDismissed(true)}
                disabled={isTransferringLocal}
                className="px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 border border-slate-700 rounded-xl transition-colors"
              >
                Keep Local Only
              </button>
            </div>
          </div>
        )}

        {/* Transfer Completed Notice */}
        {transferSuccessMessage && (
          <div className="bg-emerald-950/40 border border-emerald-500/40 text-emerald-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{transferSuccessMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setTransferSuccessMessage(null)}
              className="text-xs text-emerald-300 underline font-semibold shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Invalid Dilemma Guidance Alert */}
        {decisionError && (
          <div className="bg-[#18110b] border-2 border-amber-500/50 text-amber-200 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <Scale className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-amber-300 text-sm sm:text-base font-judicial tracking-wide">
                  A Decision Dilemma is Needed
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {decisionError.message}
                </p>
              </div>
            </div>

            {decisionError.suggestion && (
              <div className="bg-[#0e1626] border border-amber-500/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="text-amber-400 font-bold font-judicial uppercase tracking-wider block mb-0.5">
                    Example of a decision dilemma to try:
                  </span>
                  <span className="text-slate-200 font-medium italic">
                    "{decisionError.suggestion}"
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTitle(decisionError.suggestion || '');
                    setDecisionError(null);
                  }}
                  className="px-4 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl shrink-0 transition-all font-judicial shadow-sm self-start sm:self-auto"
                >
                  Use This Example
                </button>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDecisionError(null)}
                className="text-xs text-amber-400/80 hover:text-amber-300 underline px-2 py-1"
              >
                Dismiss Notice
              </button>
            </div>
          </div>
        )}

        {/* Custom Key Token Quota Exhaustion & Model Switch Verification Banner */}
        {quotaSwitchSuggestion && (
          <div className="bg-[#191209] border-2 border-amber-500/70 text-amber-100 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 animate-in fade-in duration-200">
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <AlertCircle className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                    Token Quota Alert
                  </span>
                  <h3 className="font-bold text-amber-300 text-sm sm:text-base font-judicial tracking-wide">
                    Rate Limit Hit on {quotaSwitchSuggestion.attemptedModel}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Your custom Gemini API key has temporarily reached its request or token limit on <strong className="text-amber-200">{quotaSwitchSuggestion.attemptedModel}</strong>.
                </p>
              </div>
            </div>

            <div className="bg-[#0e1626] border border-amber-500/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider font-judicial block">
                  Suggested Fail-Safe Model
                </span>
                <p className="text-xs text-slate-200 font-medium">
                  Switch to <strong className="text-amber-300 font-mono text-sm">{quotaSwitchSuggestion.suggestedModel}</strong> and immediately retry your decision analysis?
                </p>
                <p className="text-[11px] text-slate-400">
                  ⚡ High-availability, ultra-low latency model with its own independent token quota bucket.
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => handleConfirmSwitchModel(quotaSwitchSuggestion.suggestedModel)}
                  className="px-5 py-2.5 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-xl font-judicial shadow-md transition-all active:scale-98"
                >
                  ✓ Verify & Switch to {quotaSwitchSuggestion.suggestedModel}
                </button>
                <button
                  type="button"
                  onClick={() => setIsKeyModalOpen(true)}
                  className="px-3.5 py-2.5 text-xs font-bold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-xl font-judicial transition-all"
                >
                  Pick Other Model
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => setQuotaSwitchSuggestion(null)}
                className="text-xs text-amber-400/80 hover:text-amber-300 underline px-2 py-1"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Error notification */}
        {error && (
          <div className="bg-[#1a1512] border border-amber-500/40 text-amber-200 rounded-2xl p-4 sm:p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-start sm:items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
              <div>
                <strong className="font-bold text-amber-300 block sm:inline mr-2 font-judicial">
                  Notice From The Bench
                </strong>
                <span className="text-slate-300">{error}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              {!error.includes('3 free public tiebreaks') && !error.includes('daily AI token limit') && (
                <button
                  onClick={() => handleAnalyze({ title, options, context, userPriorities })}
                  disabled={isLoading}
                  className="px-4 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 active:scale-98 rounded-lg shadow-sm transition-all font-judicial"
                >
                  {isLoading ? 'Retrying...' : 'Retry Now'}
                </button>
              )}
              <button
                onClick={() => setIsKeyModalOpen(true)}
                className="px-3 py-1.5 text-xs font-bold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-all font-judicial flex items-center gap-1.5"
              >
                <Key className="w-3.5 h-3.5" />
                <span>AI Key Settings</span>
              </button>
              <button
                onClick={() => setError(null)}
                className="text-xs text-amber-400/80 hover:text-amber-300 underline px-2 py-1"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* View Routing */}
        {activeNav === 'templates' && (
          <TemplatesView onSelectTemplate={handleSelectTemplate} />
        )}

        {activeNav === 'journal' && (
          <DecisionJournal
            savedDecisions={savedDecisions}
            onOpenDecision={handleOpenSavedDecision}
            onDeleteDecision={handleDeleteDecision}
            onUpdateStatus={handleUpdateStatus}
            onNewDecision={handleStartNewDecision}
            user={currentUser}
            onSignIn={handleGoogleSignIn}
          />
        )}

        {activeNav === 'studio' && (
          <div className="space-y-8">
            {/* Hero Section if no active analysis */}
            {!analysis && (
              <div className="bg-[#0e1626] text-white rounded-3xl overflow-hidden shadow-2xl border border-amber-500/20 relative">
                <div className="grid grid-cols-1 lg:grid-cols-12 foldable-hero-split items-stretch">
                  <div className="lg:col-span-7 foldable-hero-left p-6 sm:p-12 lg:p-14 flex flex-col justify-center space-y-4 relative z-10">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2.5 text-amber-400 text-xs font-bold uppercase tracking-widest font-judicial">
                        <Scale className="w-4 h-4 stroke-[2.5]" />
                        <span>The High Court of Decision Science</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsTutorialModalOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-all font-judicial"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>1-Min Tour</span>
                      </button>
                    </div>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-judicial tracking-wide text-amber-100 leading-tight">
                      When logic stalls and minds divide, the bench shall rule.
                    </h1>
                    <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
                        Break through indecision. The Great Tiebreaker balances your tough choices through <strong>weighted pros & cons</strong>, <strong>side-by-side comparison tables</strong>, and <strong>strategic SWOT analysis</strong>.
                    </p>

                    <div className="pt-3 flex flex-wrap items-center gap-5 text-xs text-slate-200 font-judicial">
                      <span className="flex items-center gap-2 text-amber-300 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Weighted Pros & Cons
                      </span>
                      <span className="flex items-center gap-2 text-amber-300 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Priority Sliders
                      </span>
                      <span className="flex items-center gap-2 text-amber-300 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        SWOT Breakdown
                      </span>
                      <span className="flex items-center gap-2 text-amber-300 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Gut Check & Coin Toss
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-5 foldable-hero-right relative min-h-[240px] sm:min-h-[280px] lg:min-h-full">
                    <img
                      src="/src/assets/images/tiebreaker_balance_hero_1793294709415.jpg"
                      alt="The Great Tiebreaker balance scale in equilibrium"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#0e1626] via-[#0e1626]/50 to-transparent" />
                  </div>
                </div>
              </div>
            )}

            {/* Dilemma Input Studio */}
            {!analysis ? (
              <DecisionForm
                initialTitle={title}
                initialOptions={options}
                initialContext={context}
                initialPriorities={userPriorities}
                onSubmit={handleAnalyze}
                isLoading={isLoading}
                onLoadTemplate={() => setActiveNav('templates')}
                onClearForm={handleStartNewDecision}
                customApiKey={customApiKey}
                selectedModel={customApiKey.trim() ? selectedModel : 'gemini-3.1-flash-lite'}
                freeUsesCount={freeUsesCount}
                maxFreeUses={MAX_FREE_USES}
                onOpenKeyModal={() => setIsKeyModalOpen(true)}
                onFreeLimitReached={handleFreeLimitReached}
                onSyncFreeUses={handleSyncFreeUsesRemaining}
              />
            ) : (
              /* Active Analysis Results Viewport */
              <div className="space-y-6">
                {/* Active Dilemma Header & Sub-Bar */}
                <div className="bg-[#0e1626] rounded-2xl border border-slate-800 p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center flex-wrap gap-2 text-xs text-amber-400 font-bold font-judicial uppercase tracking-wider mb-1">
                      <Gavel className="w-3.5 h-3.5" />
                      <span>Decision Evaluated</span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-slate-200">Verdict In Effect</span>
                      {analysis?.modelUsed && (
                        <>
                          <span aria-hidden="true" className="text-slate-600">·</span>
                          <span className="text-amber-300 font-mono text-[10px] bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded uppercase tracking-wide flex items-center gap-1">
                            ⚡ {analysis.modelUsed}
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold font-judicial text-slate-100">
                      {title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      {options.map((opt, i) => (
                        <span
                          key={i}
                          className="text-xs font-semibold text-slate-200 bg-[#121c2e] border border-slate-700/80 px-2.5 py-1 rounded-lg"
                        >
                          <strong className="text-amber-400 font-judicial mr-1">{String.fromCharCode(65 + i)}:</strong> {opt}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 self-start md:self-auto">
                    <button
                      type="button"
                      onClick={() => setAnalysis(null)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-200 hover:text-amber-200 bg-[#131d31] hover:bg-slate-800 border border-slate-700 rounded-xl transition-colors font-judicial"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit Dilemma</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleStartNewDecision}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-xl transition-colors font-judicial tracking-wide"
                    >
                      <span>New Decision</span>
                    </button>
                  </div>
                </div>

                {/* Analysis Frameworks Segmented Switcher */}
                <div className="bg-[#0e1626] border border-slate-800 p-1.5 rounded-2xl flex items-center gap-1.5 overflow-x-auto shadow-md">
                  <button
                    onClick={() => setActiveAnalysisTab('verdict')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap shrink-0 font-judicial ${
                      activeAnalysisTab === 'verdict'
                        ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                        : 'text-slate-200 hover:text-amber-200 hover:bg-[#121c2e]'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>The Verdict</span>
                  </button>

                  <button
                    onClick={() => setActiveAnalysisTab('proscons')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap shrink-0 font-judicial ${
                      activeAnalysisTab === 'proscons'
                        ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                        : 'text-slate-200 hover:text-amber-200 hover:bg-[#121c2e]'
                    }`}
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>Pros & Cons</span>
                  </button>

                  <button
                    onClick={() => setActiveAnalysisTab('matrix')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap shrink-0 font-judicial ${
                      activeAnalysisTab === 'matrix'
                        ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                        : 'text-slate-200 hover:text-amber-200 hover:bg-[#121c2e]'
                    }`}
                  >
                    <Table className="w-3.5 h-3.5" />
                    <span>Comparison Table</span>
                  </button>

                  <button
                    onClick={() => setActiveAnalysisTab('swot')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap shrink-0 font-judicial ${
                      activeAnalysisTab === 'swot'
                        ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                        : 'text-slate-200 hover:text-amber-200 hover:bg-[#121c2e]'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>SWOT Analysis</span>
                  </button>

                  <button
                    onClick={() => setActiveAnalysisTab('lab')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap shrink-0 font-judicial ${
                      activeAnalysisTab === 'lab'
                        ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                        : 'text-slate-200 hover:text-amber-200 hover:bg-[#121c2e]'
                    }`}
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>Gut Check & Coin Flip</span>
                  </button>
                </div>

                {/* Sub-Views */}
                {activeAnalysisTab === 'verdict' && (
                  <VerdictScorecard
                    analysis={analysis}
                    userWeights={userWeights}
                    onWeightChange={handleWeightChange}
                    onResetWeights={handleResetWeights}
                  />
                )}

                {activeAnalysisTab === 'proscons' && (
                  <ProsConsView
                    optionsAnalysis={analysis.optionsAnalysis}
                    onAddCustomItem={handleAddCustomItem}
                    onRemoveCustomItem={handleRemoveCustomItem}
                  />
                )}

                {activeAnalysisTab === 'matrix' && (
                  <ComparisonMatrix
                    criteria={analysis.comparisonCriteria}
                    optionsAnalysis={analysis.optionsAnalysis}
                    userWeights={userWeights}
                  />
                )}

                {activeAnalysisTab === 'swot' && (
                  <SwotAnalysisView optionsAnalysis={analysis.optionsAnalysis} />
                )}

                {activeAnalysisTab === 'lab' && (
                  <TiebreakerLab
                    analysis={analysis}
                    decisionTitle={title}
                    customApiKey={customApiKey}
                    selectedModel={customApiKey.trim() ? selectedModel : 'gemini-3.1-flash-lite'}
                    onFreeLimitReached={handleFreeLimitReached}
                    onSyncFreeUses={handleSyncFreeUsesRemaining}
                  />
                )}
              </div>
            )}

            {/* Frameworks Guide Component */}
            <FrameworksGuide />
          </div>
        )}
      </main>

      {/* Clean Judicial Footer */}
      <footer className="mt-auto border-t border-amber-500/20 bg-[#070b12] py-8 safe-area-bottom">
        <div className="max-w-7xl mx-auto safe-area-x flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-200">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-center sm:text-left">
            <Scale className="w-4 h-4 text-amber-400 stroke-[2.5] shrink-0" />
            <span className="font-bold text-amber-200 font-judicial tracking-wide">The Great Tiebreaker</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-200">Court of High Deliberation & Cognitive Decision Science</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <button
              onClick={() => setIsTutorialModalOpen(true)}
              className="text-xs text-amber-400 hover:text-amber-300 underline font-medium"
            >
              Interactive Tutorial
            </button>
            <span className="text-slate-600">·</span>
            <button
              onClick={() => setIsKeyModalOpen(true)}
              className="text-xs text-amber-400 hover:text-amber-300 underline font-medium"
            >
              AI Key & Settings
            </button>
            <span className="text-slate-600">·</span>
            <button
              onClick={() => setIsAnalyticsModalOpen(true)}
              className="text-xs text-amber-400 hover:text-amber-300 underline font-medium inline-flex items-center gap-1"
            >
              <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin Analytics</span>
            </button>
            <span className="text-slate-600">·</span>
            <span className="text-slate-200 font-medium">Created by Xavier Matos</span>
          </div>
        </div>
      </footer>

      {/* AI Key & Model Settings Modal */}
      <ApiKeySettingsModal
        isOpen={isKeyModalOpen}
        onClose={() => setIsKeyModalOpen(false)}
        customApiKey={customApiKey}
        onSaveApiKey={handleSaveApiKey}
        selectedModel={selectedModel}
        onSelectModel={handleSelectModel}
        freeUsesCount={freeUsesCount}
        maxFreeUses={MAX_FREE_USES}
      />

      {/* Interactive Newcomer Tutorial Modal */}
      <TutorialModal
        isOpen={isTutorialModalOpen}
        onClose={() => setIsTutorialModalOpen(false)}
        onLoadSample={() => {
          setActiveNav('templates');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenKeyModal={() => setIsKeyModalOpen(true)}
      />

      {/* Admin Analytics Modal */}
      <AdminAnalyticsModal
        isOpen={isAnalyticsModalOpen}
        onClose={() => setIsAnalyticsModalOpen(false)}
      />
    </div>
  );
}
