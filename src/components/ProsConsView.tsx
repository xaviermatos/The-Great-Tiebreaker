import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, ShieldCheck, Plus, Trash2, Filter, Scale } from 'lucide-react';
import { OptionAnalysis, ProItem, ConItem } from '../types/decision';

interface ProsConsViewProps {
  optionsAnalysis: OptionAnalysis[];
  onAddCustomItem?: (optionIndex: number, type: 'pro' | 'con', item: ProItem | ConItem) => void;
  onRemoveCustomItem?: (optionIndex: number, type: 'pro' | 'con', itemId: string) => void;
}

export const ProsConsView: React.FC<ProsConsViewProps> = ({
  optionsAnalysis,
  onAddCustomItem,
  onRemoveCustomItem,
}) => {
  const [selectedOptionIndex, setSelectedOptionIndex] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Custom item form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItemType, setNewItemType] = useState<'pro' | 'con'>('pro');
  const [newPoint, setNewPoint] = useState('');
  const [newExplanation, setNewExplanation] = useState('');
  const [newCategory, setNewCategory] = useState('Personal Wellbeing');
  const [newWeight, setNewWeight] = useState(3);
  const [newMitigation, setNewMitigation] = useState('');

  const currentOption = optionsAnalysis[selectedOptionIndex] || optionsAnalysis[0];

  if (!currentOption) return null;

  const allPros = [...currentOption.pros, ...(currentOption.customPros || [])];
  const allCons = [...currentOption.cons, ...(currentOption.customCons || [])];

  const filteredPros =
    categoryFilter === 'All'
      ? allPros
      : allPros.filter((p) => p.category.toLowerCase() === categoryFilter.toLowerCase());

  const filteredCons =
    categoryFilter === 'All'
      ? allCons
      : allCons.filter((c) => c.category.toLowerCase() === categoryFilter.toLowerCase());

  const totalProsWeight = allPros.reduce((acc, p) => acc + (p.impactWeight || 1), 0);
  const totalConsWeight = allCons.reduce((acc, c) => acc + (c.impactWeight || 1), 0);
  const netScore = totalProsWeight - totalConsWeight;

  const categories = Array.from(
    new Set([
      'All',
      ...allPros.map((p) => p.category),
      ...allCons.map((c) => c.category),
    ])
  );

  const handleCreateCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPoint.trim() || !onAddCustomItem) return;

    if (newItemType === 'pro') {
      const item: ProItem = {
        id: `custom-pro-${Date.now()}`,
        point: newPoint.trim(),
        explanation: newExplanation.trim() || 'Custom factor entered into evidence.',
        category: newCategory,
        impactWeight: newWeight,
      };
      onAddCustomItem(selectedOptionIndex, 'pro', item);
    } else {
      const item: ConItem = {
        id: `custom-con-${Date.now()}`,
        point: newPoint.trim(),
        explanation: newExplanation.trim() || 'Custom vulnerability entered into evidence.',
        category: newCategory,
        impactWeight: newWeight,
        mitigationStrategy: newMitigation.trim() || undefined,
      };
      onAddCustomItem(selectedOptionIndex, 'con', item);
    }

    setNewPoint('');
    setNewExplanation('');
    setNewMitigation('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Option Selector Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0e1626] p-4 rounded-2xl border border-slate-800 shadow-md">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {optionsAnalysis.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedOptionIndex(idx)}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap shrink-0 font-judicial ${
                selectedOptionIndex === idx
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                  : 'bg-[#131d31] text-slate-300 hover:text-amber-200 border border-slate-700/80'
              }`}
            >
              Path {String.fromCharCode(65 + idx)}: {opt.optionName}
            </button>
          ))}
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Filter className="w-3.5 h-3.5 text-amber-400/80 shrink-0" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs bg-[#131d31] border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-amber-400"
          >
            {categories.map((cat, i) => (
              <option key={i} value={cat}>
                Category: {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Option Header & Net Score Ribbon */}
      <div className="bg-[#0e1626] rounded-2xl border border-slate-800 p-6 sm:p-7 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-amber-400 font-judicial font-bold uppercase tracking-wider">
              <span>Pros & Cons Ledger</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Option {String.fromCharCode(65 + selectedOptionIndex)}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-judicial text-slate-100 mt-1">
              {currentOption.optionName}
            </h3>
          </div>

          {/* Score Counter */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl px-3 sm:px-3.5 py-1.5 text-center flex-1 xs:flex-none min-w-[78px]">
              <span className="text-[10px] uppercase font-bold text-emerald-400 block font-judicial">Total Pros</span>
              <span className="font-mono font-bold text-emerald-300 text-sm">+{totalProsWeight}</span>
            </div>
            <div className="bg-rose-950/40 border border-rose-500/30 rounded-xl px-3 sm:px-3.5 py-1.5 text-center flex-1 xs:flex-none min-w-[78px]">
              <span className="text-[10px] uppercase font-bold text-rose-400 block font-judicial">Total Cons</span>
              <span className="font-mono font-bold text-rose-300 text-sm">-{totalConsWeight}</span>
            </div>
            <div className={`rounded-xl px-3.5 sm:px-4 py-1.5 text-center border flex-1 xs:flex-none min-w-[78px] ${
              netScore > 0
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                : 'bg-slate-800 border-slate-700 text-slate-200'
            }`}>
              <span className="text-[10px] uppercase font-bold block font-judicial">Net Score</span>
              <span className="font-mono font-extrabold text-base tabular-nums">
                {netScore > 0 ? `+${netScore}` : netScore}
              </span>
            </div>
          </div>
        </div>

        {/* 2-Column Pros & Cons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 foldable-split-grid gap-8 mt-6">
          {/* Pros Column */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-emerald-500/20">
              <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs uppercase tracking-wider font-judicial">
                <ThumbsUp className="w-4 h-4 text-emerald-400" />
                <span>The Pros ({filteredPros.length})</span>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-bold">
                +{filteredPros.reduce((a, b) => a + (b.impactWeight || 1), 0)} pts
              </span>
            </div>

            <div className="space-y-3">
              {filteredPros.map((pro, index) => (
                <div
                  key={pro.id || index}
                  className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-4 space-y-1.5 transition-all hover:border-emerald-500/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-sm font-bold text-slate-100 leading-snug">
                      {pro.point}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-900/50 border border-emerald-500/30 px-2 py-0.5 rounded">
                        +{pro.impactWeight}/5
                      </span>
                      {pro.id?.startsWith('custom-') && onRemoveCustomItem && (
                        <button
                          type="button"
                          onClick={() => onRemoveCustomItem(selectedOptionIndex, 'pro', pro.id)}
                          className="text-slate-300 hover:text-rose-400 p-0.5 rounded"
                          title="Remove factor"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-normal">
                    {pro.explanation}
                  </p>
                  <div className="text-[11px] text-emerald-300 font-medium pt-1">
                    <span>Category: {pro.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cons Column */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-rose-500/20">
              <div className="flex items-center gap-2 text-rose-300 font-bold text-xs uppercase tracking-wider font-judicial">
                <ThumbsDown className="w-4 h-4 text-rose-400" />
                <span>The Cons & Risks ({filteredCons.length})</span>
              </div>
              <span className="text-xs font-mono text-rose-400 font-bold">
                -{filteredCons.reduce((a, b) => a + (b.impactWeight || 1), 0)} pts
              </span>
            </div>

            <div className="space-y-3">
              {filteredCons.map((con, index) => (
                <div
                  key={con.id || index}
                  className="bg-rose-950/20 border border-rose-500/20 rounded-xl p-4 space-y-2 transition-all hover:border-rose-500/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-sm font-bold text-slate-100 leading-snug">
                      {con.point}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-xs font-mono font-bold text-rose-300 bg-rose-900/50 border border-rose-500/30 px-2 py-0.5 rounded">
                        -{con.impactWeight}/5
                      </span>
                      {con.id?.startsWith('custom-') && onRemoveCustomItem && (
                        <button
                          type="button"
                          onClick={() => onRemoveCustomItem(selectedOptionIndex, 'con', con.id)}
                          className="text-slate-300 hover:text-rose-400 p-0.5 rounded"
                          title="Remove factor"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-normal">
                    {con.explanation}
                  </p>

                  {/* Mitigation Strategy */}
                  {con.mitigationStrategy && (
                    <div className="bg-[#121c2e] border border-amber-500/30 rounded-lg p-2.5 text-xs text-slate-100 flex items-start gap-2 mt-2">
                      <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-amber-300 font-judicial uppercase tracking-wider">Mitigation Safeguard: </strong>
                        <span className="text-slate-100">{con.mitigationStrategy}</span>
                      </div>
                    </div>
                  )}

                  <div className="text-[11px] text-rose-300 font-medium pt-0.5">
                    <span>Category: {con.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Add Custom Point Form Trigger */}
        <div className="mt-8 pt-5 border-t border-slate-800">
          {!showAddForm ? (
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center gap-1.5 text-left text-xs font-bold text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-3.5 py-2 rounded-xl transition-colors font-judicial tracking-wide max-w-full"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>Enter New Exhibit Into Evidence for {currentOption.optionName}</span>
            </button>
          ) : (
            <form onSubmit={handleCreateCustomItem} className="bg-[#121c2e] border border-slate-700 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider font-judicial">
                  Add Personal Fact to {currentOption.optionName}
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-xs text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-200 mb-1">Type</label>
                  <select
                    value={newItemType}
                    onChange={(e) => setNewItemType(e.target.value as 'pro' | 'con')}
                    className="w-full text-xs bg-[#090d16] border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100"
                  >
                    <option value="pro">Affirmative (Advantage)</option>
                    <option value="con">Liability (Disadvantage/Risk)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-200 mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full text-xs bg-[#090d16] border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100"
                  >
                    <option value="Financial">Financial</option>
                    <option value="Work-Life">Work-Life</option>
                    <option value="Career Growth">Career Growth</option>
                    <option value="Risk & Security">Risk & Security</option>
                    <option value="Personal Wellbeing">Personal Wellbeing</option>
                    <option value="Social & Family">Social & Family</option>
                    <option value="Strategic">Strategic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                    Impact Weight (1 to 5)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={newWeight}
                    onChange={(e) => setNewWeight(parseInt(e.target.value, 10))}
                    className="w-full text-xs bg-[#090d16] border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                  Fact / Point Title <span className="text-amber-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. My spouse already commutes nearby, cutting travel stress in half"
                  value={newPoint}
                  onChange={(e) => setNewPoint(e.target.value)}
                  className="w-full text-xs bg-[#090d16] border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-amber-400 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                  Explanation / Context
                </label>
                <textarea
                  rows={2}
                  placeholder="Elaborate on why this fact shifts your personal ledger..."
                  value={newExplanation}
                  onChange={(e) => setNewExplanation(e.target.value)}
                  className="w-full text-xs bg-[#090d16] border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-amber-400 placeholder:text-slate-400"
                />
              </div>

              {newItemType === 'con' && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                    Safeguard / Mitigation Strategy
                  </label>
                  <input
                    type="text"
                    placeholder="How will you protect yourself against this liability?"
                    value={newMitigation}
                    onChange={(e) => setNewMitigation(e.target.value)}
                    className="w-full text-xs bg-[#090d16] border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-amber-400 placeholder:text-slate-400"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 text-xs text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg font-judicial tracking-wide"
                >
                  Submit Factor
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
