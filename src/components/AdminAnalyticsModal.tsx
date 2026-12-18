import React, { useState, useEffect } from 'react';
import { BarChart3, Users, PlayCircle, Key, Cpu, RefreshCw, X, Shield, Award, CheckCircle2, Lock, LogOut } from 'lucide-react';
import { fetchAnalyticsSummary, AnalyticsSummary } from '../services/analyticsService';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';

interface AdminAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminAnalyticsModal: React.FC<AdminAnalyticsModalProps> = ({ isOpen, onClose }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [accessDenied, setAccessDenied] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setAccessDenied(false);
    try {
      const data = await fetchAnalyticsSummary();
      setSummary(data);
    } catch (err: any) {
      if (err?.code === 'permission-denied' || err?.message === 'ACCESS_DENIED') {
        setSummary(null);
        setAccessDenied(true);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (!currentUser) {
        setSummary(null);
        setAccessDenied(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isOpen && user && !authLoading) {
      loadData();
    }
  }, [isOpen, user, authLoading]);

  const handleGoogleLogin = async () => {
    setLoginError(null);
    setAccessDenied(false);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        console.error('Login error:', err?.code || 'auth_failed');
        setLoginError('Failed to sign in with Google. Please allow popups and try again.');
      }
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setSummary(null);
    setAccessDenied(false);
  };

  if (!isOpen) return null;

  const isAdmin = Boolean(user && !accessDenied && (summary !== null || loading));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05080f]/85 backdrop-blur-md animate-in fade-in duration-200 foldable-modal-backdrop">
      <div 
        className="relative w-full max-w-4xl bg-[#0e1626] border border-amber-500/40 rounded-3xl p-5 sm:p-8 shadow-2xl space-y-6 text-slate-100 max-h-[90vh] overflow-y-auto foldable-modal-panel"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-amber-400 uppercase tracking-widest font-judicial">
                <span>Secure Owner Telemetry</span>
                <span className="text-slate-600">·</span>
                <span>Protected View</span>
              </div>
              <h3 className="text-xl font-bold font-judicial tracking-wide text-amber-100">
                Admin Analytics Dashboard
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                className="p-2 text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-judicial"
                title="Refresh Stats"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6 relative z-10">
          {authLoading ? (
            <div className="py-20 text-center text-amber-400 font-judicial animate-pulse">
              Verifying owner credentials...
            </div>
          ) : !user ? (
            /* Login Prompt */
            <div className="py-12 px-6 text-center space-y-5 bg-[#131d31] border border-slate-700/80 rounded-2xl">
              <div className="w-14 h-14 bg-amber-500/20 border border-amber-500/40 text-amber-400 rounded-2xl flex items-center justify-center mx-auto">
                <Shield className="w-7 h-7" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h4 className="text-lg font-bold font-judicial text-amber-100">Restricted Owner Access</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Analytics telemetry is private and restricted to the authorized application owner. Please sign in with Google to authenticate.
                </p>
              </div>

              {loginError && (
                <div className="bg-rose-950/60 border border-rose-500/40 text-rose-300 p-3 rounded-xl text-xs max-w-md mx-auto">
                  Access denied. Only the verified application owner can view analytics.
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleLogin}
                className="px-6 py-3 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-xl font-judicial shadow-lg transition-all inline-flex items-center gap-2"
              >
                <Key className="w-4 h-4" />
                <span>Sign in with Google as Owner</span>
              </button>
            </div>
          ) : !isAdmin ? (
            /* Unauthorized User View */
            <div className="py-12 px-6 text-center space-y-4 bg-[#131d31] border border-rose-500/40 rounded-2xl">
              <div className="w-12 h-12 bg-rose-500/20 border border-rose-500/40 text-rose-400 rounded-2xl flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h4 className="text-lg font-bold font-judicial text-rose-300">Access Denied</h4>
                <p className="text-xs text-slate-300">
                  This account does not have owner permissions to view telemetry.
                </p>
              </div>
              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl inline-flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : loading && !summary ? (
            <div className="py-20 text-center text-amber-400 font-judicial animate-pulse">
              Loading portfolio telemetry from Firestore...
            </div>
          ) : summary ? (
            <>
              {/* Authorized Owner Header Bar */}
              <div className="flex items-center justify-between bg-[#131d31] border border-emerald-500/30 px-4 py-2.5 rounded-xl text-xs">
                <div className="flex items-center gap-2 text-emerald-300 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Authenticated as Authorized Owner</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-slate-400 hover:text-rose-300 transition-colors inline-flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>

              {/* Top Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#131d31] border border-slate-700/80 rounded-2xl p-4 space-y-1 shadow-md">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                    <span>Unique Visitors</span>
                    <Users className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-amber-200 font-judicial">
                    {summary.uniqueVisitors}
                  </div>
                  <div className="text-[10px] text-slate-400">Tracked visitor sessions</div>
                </div>

                <div className="bg-[#131d31] border border-slate-700/80 rounded-2xl p-4 space-y-1 shadow-md">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                    <span>Total Decisions Run</span>
                    <PlayCircle className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-amber-200 font-judicial">
                    {summary.totalDecisionRuns}
                  </div>
                  <div className="text-[10px] text-slate-400">Verdicts generated</div>
                </div>

                <div className="bg-[#131d31] border border-slate-700/80 rounded-2xl p-4 space-y-1 shadow-md">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                    <span>Free Tier Runs</span>
                    <Award className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-emerald-300 font-judicial">
                    {summary.freeRuns}
                  </div>
                  <div className="text-[10px] text-slate-400">Public weekly quota runs</div>
                </div>

                <div className="bg-[#131d31] border border-slate-700/80 rounded-2xl p-4 space-y-1 shadow-md">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                    <span>BYOK / Custom Keys</span>
                    <Key className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-amber-300 font-judicial">
                    {summary.byokRuns}
                  </div>
                  <div className="text-[10px] text-slate-400">Unlimited custom key runs</div>
                </div>
              </div>

              {/* Model Breakdown & Recent Runs Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Model Breakdown */}
                <div className="lg:col-span-5 bg-[#131d31] border border-slate-700/80 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300 font-judicial uppercase tracking-wider">
                    <Cpu className="w-4 h-4 text-amber-400" />
                    <span>AI Model Distribution</span>
                  </div>

                  <div className="space-y-3">
                    {Object.keys(summary.modelBreakdown).length === 0 ? (
                      <div className="text-xs text-slate-400 py-6 text-center italic">No model runs recorded yet.</div>
                    ) : (
                      Object.entries(summary.modelBreakdown).map(([model, count]) => {
                        const percentage = summary.totalDecisionRuns > 0 
                          ? Math.round((count / summary.totalDecisionRuns) * 100) 
                          : 0;
                        return (
                          <div key={model} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-mono font-medium text-slate-200">{model}</span>
                              <span className="text-amber-400 font-bold font-judicial">{count} runs ({percentage}%)</span>
                            </div>
                            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all duration-500" 
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Recent Decision Runs */}
                <div className="lg:col-span-7 bg-[#131d31] border border-slate-700/80 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300 font-judicial uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    <span>Recent Decision Activity</span>
                  </div>

                  <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                    {summary.recentRuns.length === 0 ? (
                      <div className="text-xs text-slate-400 py-6 text-center italic">No recent decision activity recorded.</div>
                    ) : (
                      summary.recentRuns.map((run) => (
                        <div key={run.id} className="bg-[#0e1626] border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3 text-xs">
                          <div className="space-y-0.5 truncate">
                            <div className="font-bold text-slate-200 truncate" title={run.titleSnippet}>
                              "{run.titleSnippet}"
                            </div>
                            <div className="text-[10px] text-slate-400 flex items-center gap-2">
                              <span>{new Date(run.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}</span>
                              <span>·</span>
                              <span className="text-amber-300 font-mono">{run.modelUsed}</span>
                            </div>
                          </div>

                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded shrink-0 font-judicial ${
                            run.isCustomKey 
                              ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40' 
                              : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                          }`}>
                            {run.isCustomKey ? 'BYOK' : 'Free Tier'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
