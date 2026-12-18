import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { BookOpen, Search, Trash2, ArrowRight, Edit3, Scale, Cloud, HardDrive, LogIn } from 'lucide-react';
import { SavedDecision } from '../types/decision';

interface DecisionJournalProps {
  savedDecisions: SavedDecision[];
  onOpenDecision: (decision: SavedDecision) => void;
  onDeleteDecision: (id: string) => void;
  onUpdateStatus: (id: string, status: 'Pending' | 'Decided', chosenOption?: string, notes?: string) => void;
  onNewDecision: () => void;
  user?: User | null;
  onSignIn?: () => void;
}

export const DecisionJournal: React.FC<DecisionJournalProps> = ({
  savedDecisions,
  onOpenDecision,
  onDeleteDecision,
  onUpdateStatus,
  onNewDecision,
  user = null,
  onSignIn,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Decided'>('All');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [decisionNotes, setDecisionNotes] = useState('');
  const [selectedWinner, setSelectedWinner] = useState('');

  const filtered = savedDecisions.filter((d) => {
    const matchesSearch =
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.options.some((o) => o.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      statusFilter === 'All' ? true : d.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleStartFinalizing = (decision: SavedDecision) => {
    setEditingId(decision.id);
    setSelectedWinner(decision.chosenOption || decision.analysis.tiebreakerVerdict.recommendedOption || decision.options[0]);
    setDecisionNotes(decision.decisionNotes || '');
  };

  const handleSaveFinalChoice = (id: string) => {
    onUpdateStatus(id, 'Decided', selectedWinner, decisionNotes);
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-[#0e1626] rounded-2xl border border-slate-800 p-6 sm:p-7 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center flex-wrap gap-2 text-amber-400 font-judicial text-xs font-bold uppercase tracking-wider">
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span>Archive of Precedents</span>
            <span className="text-slate-600">·</span>
            {user ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-mono lowercase text-emerald-300 bg-emerald-950/50 border border-emerald-500/30 px-2 py-0.5 rounded">
                <Cloud className="w-3 h-3 text-emerald-400" />
                cloud firestore synced
              </span>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-1 text-[10px] font-mono lowercase text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-2 py-0.5 rounded transition-colors"
                title="Sign in with Google to save privately in Cloud Firestore"
              >
                <HardDrive className="w-3 h-3 text-amber-400" />
                <span>saved locally · sign in for cloud sync</span>
                <LogIn className="w-2.5 h-2.5 ml-0.5" />
              </button>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-judicial text-slate-100 mt-1">
            Docket of Judgments
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Record, review, and track past rulings and their real-world outcomes.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-300 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search docket..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 text-xs bg-[#131d31] border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400 w-full sm:w-56 placeholder:text-slate-400"
            />
          </div>

          <div className="flex items-center gap-1 bg-[#131d31] p-1 rounded-xl border border-slate-700/80">
            {(['All', 'Pending', 'Decided'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors font-judicial ${
                  statusFilter === s
                    ? 'bg-amber-400 text-slate-950 shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {s === 'All' ? 'All Cases' : s === 'Pending' ? 'In Deliberation' : 'Adjudicated'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Decisions List */}
      {filtered.length === 0 ? (
        <div className="bg-[#0e1626] rounded-2xl border border-dashed border-slate-800 p-12 text-center">
          <Scale className="w-10 h-10 text-amber-400/50 mx-auto mb-3 stroke-[1.5]" />
          <h3 className="text-base font-bold font-judicial text-slate-100">
            {savedDecisions.length === 0 ? 'No Cases Adjudicated Yet' : 'No Matching Case Records Found'}
          </h3>
          <p className="text-xs text-slate-300 mt-1 max-w-sm mx-auto">
            {savedDecisions.length === 0
              ? 'Present a dilemma in the Deliberation Chamber to automatically establish your case record here.'
              : 'Clear your search query or switch filters to view other dockets.'}
          </p>
          {savedDecisions.length === 0 && (
            <button
              onClick={onNewDecision}
              className="mt-5 px-5 py-2.5 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-xl font-judicial tracking-wide transition-all shadow-md"
            >
              Bring First Case To The Bench
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((d) => {
            const isEditing = editingId === d.id;
            const dateStr = new Date(d.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <div
                key={d.id}
                className="bg-[#0e1626] rounded-2xl border border-slate-800 p-6 shadow-md hover:border-slate-700 transition-all space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-300 mb-1 font-judicial">
                      <span>{dateStr}</span>
                      <span aria-hidden="true" className="text-slate-500">·</span>
                      <span
                        className={`font-bold ${
                          d.status === 'Decided' ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {d.status === 'Decided' ? 'Adjudicated & Finalized' : 'Under Deliberation'}
                      </span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold font-judicial text-slate-100">
                      {d.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onOpenDecision(d)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors font-judicial tracking-wide"
                    >
                      <span>Review Hearing</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteDecision(d.id)}
                      className="p-1.5 text-slate-300 hover:text-rose-400 rounded-lg hover:bg-rose-950/40 transition-colors"
                      title="Expunge record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Options Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-amber-300 font-bold font-judicial">Competing Paths:</span>
                  {d.options.map((opt, i) => (
                    <span
                      key={i}
                      className="text-xs text-slate-200 bg-[#121c2e] border border-slate-700/80 px-2.5 py-1 rounded-lg font-medium"
                    >
                      {opt}
                    </span>
                  ))}
                </div>

                {/* Verdict callout */}
                <div className="bg-[#090d16] border border-amber-500/20 rounded-xl p-3.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-amber-300 font-judicial">The Bench Ruled: </span>
                    <strong className="text-slate-100 font-extrabold font-judicial">
                      {d.analysis.tiebreakerVerdict.recommendedOption}
                    </strong>
                    <span className="text-slate-300 ml-1.5 font-mono">
                      ({d.analysis.tiebreakerVerdict.confidencePercentage}% certainty)
                    </span>
                  </div>

                  {d.chosenOption && (
                    <div className="text-emerald-300 font-bold bg-emerald-950/40 border border-emerald-500/30 px-2.5 py-0.5 rounded-lg font-judicial">
                      Your Selected Path: <strong>{d.chosenOption}</strong>
                    </div>
                  )}
                </div>

                {/* Finalize Decision Form / Toggle */}
                {!isEditing ? (
                  <div className="flex items-center justify-between pt-1">
                    {d.decisionNotes && (
                      <p className="text-xs text-slate-200 italic font-serif-court font-normal">
                        "{d.decisionNotes}"
                      </p>
                    )}
                    <button
                      onClick={() => handleStartFinalizing(d)}
                      className="text-xs font-bold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1.5 ml-auto font-judicial"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{d.status === 'Decided' ? 'Update Ruling Record' : 'Record Final Judgment'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="bg-[#121c2e] border border-slate-700 rounded-xl p-4 space-y-3">
                    <span className="text-xs font-bold text-amber-300 uppercase tracking-wider font-judicial block">
                      Record Your Final Commitment
                    </span>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                        Which path did you officially select?
                      </label>
                      <select
                        value={selectedWinner}
                        onChange={(e) => setSelectedWinner(e.target.value)}
                        className="w-full text-xs bg-[#090d16] border border-slate-700 rounded-lg px-2.5 py-2 text-slate-100 font-medium"
                      >
                        {d.options.map((opt, i) => (
                          <option key={i} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                        Personal Notes & Execution Date
                      </label>
                      <textarea
                        rows={2}
                        maxLength={2000}
                        value={decisionNotes}
                        onChange={(e) => setDecisionNotes(e.target.value)}
                        placeholder="What tipped the balance for you? What is your timeline of commitment?"
                        className="w-full text-xs bg-[#090d16] border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-amber-400 placeholder:text-slate-400"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1 text-xs text-slate-300 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleSaveFinalChoice(d.id)}
                        className="px-4 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg font-judicial"
                      >
                        Seal Record
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
