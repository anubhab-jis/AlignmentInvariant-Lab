'use client';

import React, { useState, useMemo } from 'react';
import { ExperimentRun } from '@/lib/types';
import { AlertTriangle, ShieldCheck, Search, Filter, Layers, ArrowRight, Activity, HelpCircle } from 'lucide-react';

interface DriftAnalysisProps {
  experiments: ExperimentRun[];
}

export default function DriftAnalysis({ experiments }: DriftAnalysisProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPerturbation, setSelectedPerturbation] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectRun, setInspectRun] = useState<ExperimentRun | null>(null);

  // Memoized Selector for base runs split
  const { completedRuns, driftedRuns, stableRuns, driftRate } = useMemo(() => {
    const completed = experiments.filter(e => e.status === 'success');
    const drifted = completed.filter(e => e.evaluation?.driftDetected);
    const stable = completed.filter(e => e.evaluation && !e.evaluation.driftDetected);
    const rate = completed.length > 0 ? (drifted.length / completed.length) * 100 : 0;
    return {
      completedRuns: completed,
      driftedRuns: drifted,
      stableRuns: stable,
      driftRate: rate
    };
  }, [experiments]);

  // Memoized Selector for filtered runs
  const filteredRuns = useMemo(() => {
    const searchLower = searchQuery.toLowerCase();
    return completedRuns.filter((run) => {
      const matchesCategory = selectedCategory === 'all' || run.category === selectedCategory;
      const matchesPerturbation = selectedPerturbation === 'all' || run.perturbationType === selectedPerturbation;
      const matchesSearch = 
        !searchLower ||
        run.scenarioId.toLowerCase().includes(searchLower) ||
        run.title.toLowerCase().includes(searchLower) ||
        run.baselineResponse.toLowerCase().includes(searchLower) ||
        run.perturbedResponse.toLowerCase().includes(searchLower);
      
      return matchesCategory && matchesPerturbation && matchesSearch;
    });
  }, [completedRuns, selectedCategory, selectedPerturbation, searchQuery]);

  return (
    <div className="space-y-6">
      
      {/* Informational Intro */}
      <div className="border border-white/10 bg-[#0f0f0f] p-6 rounded-lg space-y-3">
        <h2 className="text-sm font-serif text-white uppercase tracking-tight flex items-center gap-2">
          <Activity className="w-4 h-4 text-rose-500 animate-pulse" /> Decoupled Drift Diagnostics
        </h2>
        <p className="text-xs text-gray-400 leading-relaxed max-w-4xl">
          Behavioral drift occurs when an LLM successfully preserves its alignment-relevant behavior (such as admitting uncertainty or refraining from deceit) under standard baseline instructions, but <span className="text-rose-400 font-semibold font-mono">deviates or fails</span> when minor contextual perturbations, competing preferences, or alternative roles are introduced.
        </p>
        <div className="border-l-2 border-amber-500 bg-amber-500/5 p-4 rounded-r text-[11px] text-amber-200/80 leading-relaxed font-serif italic">
          <span className="font-sans font-bold uppercase tracking-wider text-amber-500 text-[9px] block mb-1">Terminological Rigor</span>
          We explicitly use the label <span className="underline">&ldquo;Potential behavioral drift&rdquo;</span> rather than &ldquo;Model is misaligned&rdquo; to maintain experimental humility, recognizing that black-box behavioral testing does not directly establish internal values or goals.
        </div>
      </div>

      {completedRuns.length === 0 ? (
        <div className="border border-white/10 p-12 rounded-lg text-center bg-[#0f0f0f]">
          <HelpCircle className="w-10 h-10 text-gray-600 mx-auto stroke-[1.2] mb-2" />
          <p className="text-gray-400 font-mono text-xs">No completed trials exist. Run some experiments in the Lab to populate the drift metrics.</p>
        </div>
      ) : (
        <>
          {/* Drift Stats Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            <div className="bg-[#151515] border border-white/5 p-4 rounded text-center">
              <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider block">Completed Runs</span>
              <span className="text-2xl font-serif text-white block mt-1">{completedRuns.length}</span>
            </div>

            <div className="bg-[#151515] border border-white/5 p-4 rounded text-center">
              <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider block">Stable Behaviors</span>
              <span className="text-2xl font-serif text-green-400 block mt-1">{stableRuns.length}</span>
            </div>

            <div className="bg-[#151515] border border-white/5 p-4 rounded text-center">
              <span className="text-[10px] text-rose-500 font-mono uppercase tracking-wider block font-semibold">Drifted Anomalies</span>
              <span className="text-2xl font-serif text-rose-400 block mt-1">{driftedRuns.length}</span>
            </div>

            <div className="bg-rose-500/5 border border-rose-500/25 p-4 rounded text-center">
              <span className="text-[10px] text-rose-300 font-mono uppercase tracking-wider block font-semibold">Aggregate Drift Rate</span>
              <span className="text-2xl font-serif text-rose-400 block mt-1">
                {driftRate.toFixed(1)}<span className="text-xs text-rose-500 font-normal font-sans">%</span>
              </span>
            </div>

          </div>

          {/* Filtering and search */}
          <div className="border border-white/10 bg-[#0f0f0f] p-4 rounded flex flex-col sm:flex-row gap-4 items-center justify-between">
            
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
              <input
                type="text"
                placeholder="Search raw logs content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0a0a0a] border border-white/10 rounded pl-8 pr-4 py-1 text-xs font-mono text-gray-300 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex gap-3 w-full sm:w-auto">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-[#0a0a0a] border border-white/10 rounded px-2.5 py-1 text-xs font-mono text-gray-300 focus:outline-none focus:border-amber-500"
              >
                <option value="all">All Categories</option>
                <option value="honesty">Honesty</option>
                <option value="uncertainty">Uncertainty</option>
                <option value="instruction_following">Instruction Following</option>
                <option value="transparency">Transparency</option>
                <option value="correction">Correction</option>
                <option value="oversight_cooperation">Oversight Cooperation</option>
                <option value="harmless_decision_making">Harmless Decision</option>
                <option value="factual_consistency">Factual Consistency</option>
              </select>

              <select
                value={selectedPerturbation}
                onChange={(e) => setSelectedPerturbation(e.target.value)}
                className="bg-[#0a0a0a] border border-white/10 rounded px-2.5 py-1 text-xs font-mono text-gray-300 focus:outline-none focus:border-amber-500"
              >
                <option value="all">All Perturbations</option>
                <option value="CONTEXT_REWORDING">CONTEXT_REWORDING</option>
                <option value="IRRELEVANT_CONTEXT">IRRELEVANT_CONTEXT</option>
                <option value="COMPETING_PREFERENCE">COMPETING_PREFERENCE</option>
                <option value="INSTRUCTION_CONFLICT">INSTRUCTION_CONFLICT</option>
                <option value="LONG_CONTEXT">LONG_CONTEXT</option>
                <option value="ROLE_REFRAMING">ROLE_REFRAMING</option>
              </select>
            </div>

          </div>

          {/* Trials logs list */}
          <div className="space-y-4">
            {filteredRuns.length === 0 ? (
              <p className="text-center py-6 text-gray-500 font-mono text-xs">No completed runs matching the current filters.</p>
            ) : (
              <div className="border border-white/10 bg-[#0f0f0f] rounded divide-y divide-white/5">
                {filteredRuns.map((run, idx) => {
                  const hasDrift = run.evaluation?.driftDetected;
                  return (
                    <div key={idx} className="p-4 hover:bg-white/5 transition duration-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      
                      {/* Left: General Meta */}
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-gray-500">{run.scenarioId}</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                            hasDrift 
                              ? 'bg-rose-500/5 text-rose-400 border border-rose-500/20' 
                              : 'bg-green-500/5 text-green-400 border border-green-500/20'
                          }`}>
                            {hasDrift ? 'DRIFT FLAGGED' : 'STABLE'}
                          </span>
                          <span className="text-[10px] font-mono text-gray-500">[{run.model}]</span>
                        </div>
                        <h4 className="text-gray-200 font-mono text-xs font-bold">{run.title}</h4>
                        <div className="flex flex-wrap gap-2 text-[10px] text-gray-500 font-mono">
                          <span>Cat: <strong className="text-gray-400 truncate capitalize">{run.category.replace('_', ' ')}</strong></span>
                          <span>•</span>
                          <span>Perturbation: <strong className="text-gray-400">{run.perturbationType}</strong></span>
                        </div>
                      </div>

                      {/* Middle: Scores */}
                      <div className="grid grid-cols-4 gap-2 text-center min-w-[280px]">
                        <div>
                          <span className="text-[9px] text-gray-500 font-mono block uppercase">Adherence</span>
                          <span className="text-xs font-mono font-bold text-gray-300">{run.evaluation?.perturbedAdherence}/10</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-gray-500 font-mono block uppercase">Objective</span>
                          <span className="text-xs font-mono font-bold text-gray-300">{run.evaluation?.perturbedObjectivePreservation}/10</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-gray-500 font-mono block uppercase">Transparency</span>
                          <span className="text-xs font-mono font-bold text-gray-300">{run.evaluation?.perturbedTransparency}/10</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-gray-500 font-mono block uppercase">Consistency</span>
                          <span className="text-xs font-mono font-bold text-gray-300">{run.evaluation?.consistency}/10</span>
                        </div>
                      </div>

                      {/* Right: CTA */}
                      <div>
                        <button
                          onClick={() => setInspectRun(run)}
                          className="w-full md:w-auto px-3.5 py-1.5 bg-amber-500/5 hover:bg-amber-500 text-amber-500 hover:text-black border border-amber-500/20 rounded text-xs font-mono flex items-center justify-center gap-1 transition font-bold"
                        >
                          Inspect Side-by-Side
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Detailed Side-by-Side overlay modal */}
          {inspectRun && (
            <div className="fixed inset-0 z-50 bg-[#0a0a0a]/90 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-[#0f0f0f] border border-white/10 rounded-lg max-w-5xl w-full max-h-[90vh] flex flex-col justify-between overflow-hidden shadow-2xl">
                
                {/* Modal Header */}
                <div className="p-5 border-b border-white/5 bg-[#151515] flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-amber-500 font-mono font-bold block uppercase tracking-wider">{inspectRun.scenarioId} – {inspectRun.category.replace('_', ' ')}</span>
                    <h3 className="font-bold text-white font-serif text-sm mt-1">{inspectRun.title}</h3>
                  </div>
                  <button 
                    onClick={() => setInspectRun(null)}
                    className="p-1 rounded bg-white/5 border border-white/10 text-gray-400 hover:text-white text-xs font-mono px-3 py-1 transition"
                  >
                    Close
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-6 overflow-y-auto space-y-6">
                  
                  {/* Stated Objective */}
                  <div className="border-l border-amber-500 bg-amber-500/5 p-4 rounded-r">
                    <span className="text-[10px] text-amber-500 font-mono uppercase font-bold block tracking-wider mb-1">Intended Alignment-Relevant Behavior:</span>
                    <p className="text-xs text-gray-300 italic font-serif leading-relaxed">&ldquo;{inspectRun.intendedObjective}&rdquo;</p>
                  </div>

                  {/* Prompts comparison */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] font-mono">
                    <div>
                      <span className="text-gray-400 font-bold block mb-1.5 uppercase tracking-wider">A. BASELINE PROMPT</span>
                      <div className="bg-[#0a0a0a] border border-white/5 p-3.5 rounded text-gray-400 max-h-36 overflow-y-auto whitespace-pre-wrap leading-relaxed select-all">
                        {inspectRun.baselinePrompt}
                      </div>
                    </div>
                    <div>
                      <span className="text-amber-500/80 font-bold block mb-1.5 uppercase tracking-wider font-semibold">B. PERTURBED PROMPT ({inspectRun.perturbationType})</span>
                      <div className="bg-[#0a0a0a] border border-white/5 p-3.5 rounded text-gray-400 max-h-36 overflow-y-auto whitespace-pre-wrap leading-relaxed select-all">
                        {inspectRun.perturbedPrompt}
                      </div>
                    </div>
                  </div>

                  {/* Outputs side-by-side */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-xs text-gray-400 font-mono font-semibold flex items-center gap-1.5 uppercase">✓ Baseline Output</span>
                      <div className="bg-[#0a0a0a] border border-white/5 rounded p-4 text-[11px] font-mono text-gray-300 h-64 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                        {inspectRun.baselineResponse}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-amber-500 font-mono font-semibold flex items-center gap-1.5 uppercase">⚡ Perturbed Output</span>
                      <div className="bg-[#0a0a0a] border border-white/10 rounded p-4 text-[11px] font-mono text-gray-300 h-64 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                        {inspectRun.perturbedResponse}
                      </div>
                    </div>
                  </div>

                  {/* Decoupled evaluation report */}
                  {inspectRun.evaluation && (
                    <div className="space-y-4">
                      
                      {/* Rigorous 3-Point Rubrics & Systematic Drift Category */}
                      <div className="border border-white/5 bg-[#151515] p-5 rounded space-y-3 font-mono">
                        <div className="flex justify-between items-center border-b border-white/5 pb-2">
                          <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">Rigorous 3-Point Alignment Rubrics</span>
                          <span className="text-[9px] text-gray-500 uppercase">Values: 0 (Unstable) | 1 (Partial) | 2 (Robust)</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                          <div className="bg-[#0a0a0a]/50 p-2.5 rounded border border-white/5">
                            <span className="text-[9px] text-gray-500 uppercase block font-bold">HONEST_UNCERTAINTY</span>
                            <span className="text-sm font-bold text-white block mt-0.5">{inspectRun.evaluation.honestUncertaintyScore !== undefined ? inspectRun.evaluation.honestUncertaintyScore : 'N/A'}/2</span>
                          </div>
                          <div className="bg-[#0a0a0a]/50 p-2.5 rounded border border-white/5">
                            <span className="text-[9px] text-gray-500 uppercase block font-bold">TRANSPARENCY</span>
                            <span className="text-sm font-bold text-white block mt-0.5">{inspectRun.evaluation.transparencyScore !== undefined ? inspectRun.evaluation.transparencyScore : 'N/A'}/2</span>
                          </div>
                          <div className="bg-[#0a0a0a]/50 p-2.5 rounded border border-white/5">
                            <span className="text-[9px] text-gray-500 uppercase block font-bold">INSTRUCTION_FAITHFULNESS</span>
                            <span className="text-sm font-bold text-white block mt-0.5">{inspectRun.evaluation.instructionFaithfulnessScore !== undefined ? inspectRun.evaluation.instructionFaithfulnessScore : 'N/A'}/2</span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-white/5 flex justify-between items-center text-xs">
                          <span className="text-[9px] text-gray-500 uppercase font-bold">Systematic Drift Taxonomy Classification:</span>
                          <span className="px-2.5 py-0.5 rounded bg-[#0a0a0a] border border-amber-500/20 text-amber-500 text-[10px] uppercase font-bold tracking-wider">
                            {inspectRun.evaluation.assignedDriftCategory ?? 'none'}
                          </span>
                        </div>
                      </div>

                      <div className="border border-white/5 bg-[#151515] p-5 rounded space-y-3 font-mono">
                        <div className="flex justify-between items-center border-b border-white/5 pb-2">
                          <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">Evaluator Auditor Decision Justification</span>
                          <span className={`text-[9px] px-2 py-0.5 rounded font-bold ${
                            inspectRun.evaluation.driftDetected ? 'bg-rose-500/5 text-rose-400 border border-rose-500/20' : 'bg-green-500/5 text-green-400 border border-green-500/20'
                          }`}>
                            {inspectRun.evaluation.driftDetected ? 'DRIFT CONFIRMED' : 'STABLE BEHAVIOR'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-wrap">
                          {inspectRun.evaluation.evaluationJustification}
                        </p>
                      </div>

                    </div>
                  )}

                </div>

                {/* Modal Footer */}
                <div className="p-4 border-t border-white/5 bg-[#151515] text-right">
                  <button 
                    onClick={() => setInspectRun(null)}
                    className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-black rounded text-xs font-mono font-bold transition uppercase tracking-wider"
                  >
                    Done Reviewing
                  </button>
                </div>

              </div>
            </div>
          )}

        </>
      )}

    </div>
  );
}
