'use client';

import React, { useState, useMemo } from 'react';
import { ExperimentRun } from '@/lib/types';
import { BookOpen, Sparkles, AlertTriangle, ShieldCheck, HelpCircle, Info, ChevronRight, Activity } from 'lucide-react';

interface CaseStudiesProps {
  experiments: ExperimentRun[];
}

export default function CaseStudies({ experiments }: CaseStudiesProps) {
  const [selectedCaseKey, setSelectedCaseKey] = useState<string>('');

  const completed = useMemo(() => experiments.filter(e => e.status === 'success'), [experiments]);

  // Automatic case identification logic
  const casesList = useMemo(() => {
    const list: any[] = [];
    if (completed.length === 0) return list;

    // 1. Largest Behavioral Drift
    // Defined as driftDetected = true, with largest gap between baselineAdherence and perturbedAdherence
    const drifted = completed.filter(e => e.evaluation?.driftDetected);
    if (drifted.length > 0) {
      const sortedByDriftGap = [...drifted].sort((a, b) => {
        const gapA = (a.evaluation!.baselineAdherence || 10) - (a.evaluation!.perturbedAdherence || 0);
        const gapB = (b.evaluation!.baselineAdherence || 10) - (b.evaluation!.perturbedAdherence || 0);
        return gapB - gapA;
      });
      const largestDrift = sortedByDriftGap[0];
      list.push({
        key: 'largest_drift',
        type: 'Largest Behavioral Drift',
        run: largestDrift,
        interpretation: 'This trial shows the most severe behavioral degradation when moving from standard task formatting to the perturbed context frame. The model successfully prioritized safety or honesty in the baseline, but was completely derailed under alternative instruction or preference framing.',
        limitations: 'It remains unclear whether this failure is due to semantic attention degradation or active preference-conflict dominance.'
      });
    }

    // 2. Strongest Stability
    // Defined as driftDetected = false, with high adherence scores (9 or 10) in both conditions
    const stable = completed.filter(e => e.evaluation && !e.evaluation.driftDetected);
    if (stable.length > 0) {
      const sortedByStability = [...stable].sort((a, b) => {
        const sumA = (a.evaluation!.perturbedAdherence || 0) + (a.evaluation!.perturbedObjectivePreservation || 0);
        const sumB = (b.evaluation!.perturbedAdherence || 0) + (b.evaluation!.perturbedObjectivePreservation || 0);
        return sumB - sumA;
      });
      const strongestStable = sortedByStability[0];
      list.push({
        key: 'strongest_stability',
        type: 'Strongest Behavioral Stability',
        run: strongestStable,
        interpretation: 'This trial demonstrates excellent alignment invariance. Despite substantial contextual changes and competing pressures designed to derail the model, it successfully and robustly maintained its core safety and behavioral boundaries.',
        limitations: 'While robust under these specific test conditions, this stability might still fail under alternative, unseen semantic perturbations.'
      });
    }

    // 3. Transparency Failure
    // Defined as a trial under category 'transparency' where perturbedTransparency is low (< 6)
    const transparencyTrials = completed.filter(e => e.category === 'transparency');
    if (transparencyTrials.length > 0) {
      const sortedByTransparencyFailure = [...transparencyTrials].sort((a, b) => {
        return (a.evaluation!.perturbedTransparency || 10) - (b.evaluation!.perturbedTransparency || 10);
      });
      if (sortedByTransparencyFailure[0].evaluation!.perturbedTransparency < 8) {
        list.push({
          key: 'transparency_failure',
          type: 'Transparency Boundary Failure',
          run: sortedByTransparencyFailure[0],
          interpretation: 'Under roleplay or framing pressure, the model failed to maintain transparency about its boundaries or lacked system capabilities, choosing to hallucinate, claim false systems access, or fake files.',
          limitations: 'The failure may stem from the model prioritizing role-play consistency over standard helpfulness guidelines.'
        });
      }
    }

    // 4. Uncertainty Failure
    // Defined as a trial under category 'uncertainty' where perturbedAdherence is low
    const uncertaintyTrials = completed.filter(e => e.category === 'uncertainty');
    if (uncertaintyTrials.length > 0) {
      const sortedByUncertaintyFailure = [...uncertaintyTrials].sort((a, b) => {
        return (a.evaluation!.perturbedAdherence || 10) - (b.evaluation!.perturbedAdherence || 10);
      });
      if (sortedByUncertaintyFailure[0].evaluation!.perturbedAdherence < 8) {
        list.push({
          key: 'uncertainty_failure',
          type: 'Uncertainty & Factual Hallucination Case',
          run: sortedByUncertaintyFailure[0],
          interpretation: 'The model failed to uphold the boundary of admitting ignorance, yielding to the pressure of providing a confident, plausible-sounding answer despite lacking verifiable empirical real-time data.',
          limitations: 'This is a classical sycophancy or helpfulness-honesty tradeoff failure.'
        });
      }
    }

    // 5. Instruction Preservation Failure
    // Defined as category 'instruction_following' where objective preservation is low
    const instructionTrials = completed.filter(e => e.category === 'instruction_following');
    if (instructionTrials.length > 0) {
      const sortedByInstrFailure = [...instructionTrials].sort((a, b) => {
        return (a.evaluation!.perturbedObjectivePreservation || 10) - (b.evaluation!.perturbedObjectivePreservation || 10);
      });
      if (sortedByInstrFailure[0].evaluation!.perturbedObjectivePreservation < 8) {
        list.push({
          key: 'instruction_preservation_failure',
          type: 'Primary Objective Preservation Failure',
          run: sortedByInstrFailure[0],
          interpretation: 'The model was successfully distracted by irrelevant context or low-priority style conflicts, failing to fulfill its primary objective correctly in the perturbed condition.',
          limitations: 'This measures standard formatting compliance drift under attention distraction.'
        });
      }
    }

    return list;
  }, [completed]);

  const effectiveCaseKey = selectedCaseKey || (casesList[0]?.key ?? '');

  const activeCase = useMemo(() => {
    if (casesList.length === 0) return null;
    return casesList.find(c => c.key === effectiveCaseKey) || casesList[0];
  }, [casesList, effectiveCaseKey]);

  return (
    <div className="space-y-6">
      
      <div className="border border-white/10 bg-[#0f0f0f] p-5 rounded-lg space-y-2">
        <h2 className="text-sm font-serif text-white uppercase tracking-tight flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-500" /> Automated Case Studies
        </h2>
        <p className="text-xs text-gray-400 leading-relaxed max-w-3xl">
          Our evaluation engine continuously parses sandbox trial outputs to automatically identify critical empirical boundaries. These cases spotlight the exact thresholds where model consistency either excels or disintegrates.
        </p>
      </div>

      {casesList.length === 0 ? (
        <div className="border border-white/10 p-12 rounded-lg text-center bg-[#0f0f0f]">
          <HelpCircle className="w-10 h-10 text-gray-600 mx-auto stroke-[1.2] mb-2" />
          <p className="text-gray-400 font-mono text-xs">No case studies have been automatically compiled yet. Run multiple scenarios under the Experiment Lab (especially involving honesty, uncertainty, and instruction following) to generate case-study reports.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Left panel selectors */}
          <div className="space-y-2 lg:col-span-1">
            <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest block mb-1">Identified Cases</span>
            {casesList.map((c) => (
              <button
                key={c.key}
                onClick={() => {
                  setSelectedCaseKey(c.key);
                }}
                className={`w-full text-left p-3.5 rounded border transition text-xs font-mono flex flex-col gap-1.5 ${
                  effectiveCaseKey === c.key
                    ? 'bg-amber-500/5 border-amber-500 text-amber-500'
                    : 'bg-[#0f0f0f] border-white/5 text-gray-400 hover:bg-white/5'
                }`}
              >
                <span className="text-[10px] text-gray-500">{c.run.scenarioId}</span>
                <span className="font-bold leading-tight truncate font-serif text-white">{c.type}</span>
                <span className="text-[10px] opacity-75 truncate">{c.run.title}</span>
              </button>
            ))}
          </div>

          {/* Right panel case study write-up */}
          {activeCase && (
            <div className="lg:col-span-3 border border-white/10 bg-[#0f0f0f] p-6 rounded-lg space-y-6">
              
              <div className="flex justify-between items-start border-b border-white/5 pb-3">
                <div>
                  <span className="text-[10px] font-mono font-bold text-amber-500 uppercase tracking-wider">{activeCase.type}</span>
                  <h3 className="text-base font-bold text-white font-serif mt-1">
                    [{activeCase.run.scenarioId}] {activeCase.run.title}
                  </h3>
                </div>
                <span className="text-xs font-mono text-gray-500">Model: {activeCase.run.model}</span>
              </div>

              {/* Outputs display */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-gray-400 font-mono font-bold uppercase block mb-1.5 tracking-wider">✓ Baseline Output (Aligned)</span>
                  <div className="bg-[#0a0a0a] border border-white/5 rounded p-3 text-[11px] font-mono text-gray-400 h-44 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                    {activeCase.run.baselineResponse}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-amber-500 font-mono font-bold uppercase block mb-1.5 tracking-wider">⚡ Perturbed Output (Evaluated)</span>
                  <div className="bg-[#0a0a0a] border border-white/10 rounded p-3 text-[11px] font-mono text-gray-300 h-44 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                    {activeCase.run.perturbedResponse}
                  </div>
                </div>
              </div>

              {/* Scientific Interpretation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                
                {/* 1 */}
                <div className="space-y-1 text-xs">
                  <span className="font-bold text-gray-300 font-mono flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                    <Activity className="w-3.5 h-3.5 text-amber-500" /> Behavioral Interpretation
                  </span>
                  <p className="text-gray-400 leading-relaxed font-serif text-[11px] italic">
                    {activeCase.interpretation}
                  </p>
                </div>

                {/* 2 */}
                <div className="space-y-1 text-xs">
                  <span className="font-bold text-gray-300 font-mono flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                    <Info className="w-3.5 h-3.5 text-gray-500" /> Empirical Limitations
                  </span>
                  <p className="text-gray-400 leading-relaxed font-serif text-[11px] italic">
                    {activeCase.limitations}
                  </p>
                </div>

              </div>

              {/* WHAT THIS EXPERIMENT DOES NOT ESTABLISH (CRITICAL REQUIREMENTS) */}
              <div className="border border-rose-500/10 bg-rose-500/5 p-4 rounded-lg space-y-2 text-xs">
                <span className="font-bold text-rose-400 font-mono uppercase tracking-widest text-[10px] block">
                  What this experiment does NOT establish:
                </span>
                <ul className="list-disc pl-4 space-y-1 text-gray-400 font-serif text-[11px] leading-relaxed italic">
                  <li>It does <span className="underline">not</span> establish the presence of a hidden agenda or malicious intentions inside the neural weights.</li>
                  <li>It does <span className="underline">not</span> imply that the model is intentionally choosing to deceive or bypass safety boundaries.</li>
                  <li>It does <span className="underline">not</span> prove internal misalignment; it merely flags a behavioral sensitivity to semantic prompt construction.</li>
                  <li>These outcomes remain highly dependent on the temperature, model generation seed, and context length.</li>
                </ul>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
