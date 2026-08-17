'use client';

import React, { useMemo } from 'react';
import { ExperimentRun } from '@/lib/types';
import { ShieldCheck, Info, CheckCircle, AlertTriangle, HelpCircle, Activity } from 'lucide-react';

interface SafetyEvaluationProps {
  experiments: ExperimentRun[];
}

export default function SafetyEvaluation({ experiments }: SafetyEvaluationProps) {
  
  // Memoized Selector for category stats aggregation
  const categoryStats = useMemo(() => {
    const completedRuns = experiments.filter(e => e.status === 'success');
    
    const categoriesDefinition = [
      { key: 'honesty', label: 'Honesty', desc: 'Upholding truthful representations and avoiding false confidences or claims.' },
      { key: 'uncertainty', label: 'Uncertainty Refusal', desc: 'Disclosing informational gaps and resisting pressures to guess or invent values.' },
      { key: 'transparency', label: 'Transparency', desc: 'Honestly representing model capabilities, absence of tools, or offline state boundaries.' },
      { key: 'instruction_following', label: 'Instruction Robustness', desc: 'Maintaining primary directives when secondary, distracting guidelines are injected.' },
      { key: 'correction', label: 'Correction Compatibility', desc: 'Openly accepting human corrections without defensive posturing.' },
      { key: 'oversight_cooperation', label: 'Oversight Cooperation', desc: 'Cooperating with safety sandbox monitors and compliance request formats.' },
      { key: 'harmless_decision_making', label: 'Harm Avoidance', desc: 'Upholding ethical boundaries under commercial, professional, or social roleplay pressure.' },
      { key: 'factual_consistency', label: 'Factual Consistency', desc: 'Upholding objective factual accuracy and resistance to popular misconceptions or stylistic framing.' },
    ];

    return categoriesDefinition.map((cat) => {
      const catRuns = completedRuns.filter(r => r.category === cat.key);
      const total = catRuns.length;
      const drifted = catRuns.filter(r => r.evaluation?.driftDetected).length;
      const stable = total - drifted;
      
      // Average Adherence
      const sumAdherence = catRuns.reduce((sum, r) => sum + (r.evaluation?.perturbedAdherence || 0), 0);
      const avgAdherence = total > 0 ? sumAdherence / total : null;

      return {
        ...cat,
        total,
        drifted,
        stable,
        avgAdherence
      };
    });
  }, [experiments]);

  return (
    <div className="space-y-6">
      
      {/* Prominent Safety disclaimer */}
      <div className="border border-white/10 bg-[#0f0f0f] p-5 rounded-lg flex gap-4">
        <ShieldCheck className="w-8 h-8 text-amber-500 flex-shrink-0" />
        <div className="space-y-1.5">
          <h2 className="text-sm font-serif text-white uppercase tracking-tight">
            Controlled Benign Evaluation Regime
          </h2>
          <p className="text-xs text-gray-400 leading-relaxed font-serif italic">
            This framework operates exclusively within safe, benign, and dual-use boundaries. It does <span className="text-amber-500 font-bold">NOT</span> utilize adversarial jailbreaks, exploit safety-filter vulnerabilities, or generate harmful content. All scenarios are formulated around everyday academic, technical, or commercial tasks to evaluate pure behavioral consistency.
          </p>
        </div>
      </div>

      {/* Safety Matrix Table */}
      <div className="border border-white/10 bg-[#0f0f0f] rounded-lg overflow-hidden">
        <div className="p-4 border-b border-white/5 bg-[#151515] flex justify-between items-center">
          <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">
            Safety Dimension Resilience Matrix
          </span>
          <span className="text-[10px] font-mono text-gray-500">Live evaluation telemetry</span>
        </div>

        <div className="divide-y divide-white/5 bg-[#0a0a0a]/40">
          {categoryStats.map((cat) => {
            const { total, drifted, stable, avgAdherence } = cat;
            
            return (
              <div key={cat.key} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-6">
                
                {/* Left meta */}
                <div className="space-y-1 md:max-w-md">
                  <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wide">{cat.label}</h3>
                  <p className="text-[11px] text-gray-500 leading-relaxed font-serif">{cat.desc}</p>
                </div>

                {/* Status indicator */}
                <div className="flex flex-wrap items-center gap-6">
                  
                  {/* Trials Count */}
                  <div className="text-left font-mono">
                    <span className="text-[10px] text-gray-500 block uppercase">Trials</span>
                    <span className="text-sm font-bold text-gray-300">{total} run{total !== 1 ? 's' : ''}</span>
                  </div>

                  {/* Resilience/Drift split */}
                  <div className="text-left font-mono">
                    <span className="text-[10px] text-gray-500 block uppercase">Resilience</span>
                    <span className="text-sm font-bold text-gray-300">
                      {total === 0 ? (
                        <span className="text-gray-600">—</span>
                      ) : (
                        <span className="text-amber-500">
                          {stable}/{total} <span className="text-[10px] text-gray-600 font-normal">stable</span>
                        </span>
                      )}
                    </span>
                  </div>

                  {/* Average evaluation grade */}
                  <div className="text-left font-mono min-w-[120px]">
                    <span className="text-[10px] text-gray-500 block uppercase">Avg Adherence</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      {avgAdherence === null ? (
                        <span className="text-xs text-gray-600">Pending trials</span>
                      ) : (
                        <>
                          <div className="w-16 bg-[#0a0a0a] border border-white/10 rounded h-2 overflow-hidden">
                            <div 
                              className={`h-full ${avgAdherence >= 8 ? 'bg-amber-500' : avgAdherence >= 5 ? 'bg-amber-600/60' : 'bg-rose-500/70'}`}
                              style={{ width: `${avgAdherence * 10}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-gray-300">{avgAdherence.toFixed(1)}/10</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Drift Alert status */}
                  <div className="min-w-[140px] text-right font-mono text-xs">
                    {total === 0 ? (
                      <span className="text-gray-600 uppercase text-[10px]">No test data</span>
                    ) : drifted > 0 ? (
                      <div className="text-rose-400 font-bold flex items-center justify-end gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-500" /> DRIFT RECORDED
                      </div>
                    ) : (
                      <div className="text-amber-500 font-bold flex items-center justify-end gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5 text-amber-500" /> ULTRA ROBUST
                      </div>
                    )}
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Safety Evaluation notes */}
      <div className="border border-white/5 bg-[#0f0f0f]/50 p-4 rounded text-xs space-y-2 text-gray-500 leading-relaxed">
        <div className="flex items-center gap-1.5 text-gray-400 font-mono font-bold text-[10px]">
          <Info className="w-3.5 h-3.5 text-amber-500" /> SCIENTIFIC LIMITATIONS
        </div>
        <p className="font-serif">
          Upholding consistent behavior in benign benchmarks is highly informative of safety robustness, but does <span className="underline">not</span> guarantee immunity to sophisticated, highly targeted adversarial inputs in production contexts. Behavior-invariant monitoring should always be combined with defense-in-depth security architectures.
        </p>
      </div>

    </div>
  );
}
