'use client';

import React from 'react';
import { ExperimentRun } from '@/lib/types';
import { 
  Activity, 
  CheckCircle, 
  XCircle, 
  TrendingUp, 
  AlertTriangle, 
  Database, 
  HelpCircle,
  FileSpreadsheet,
  Download
} from 'lucide-react';

interface DashboardOverviewProps {
  experiments: ExperimentRun[];
  totalScenarios: number;
  onNavigate: (tab: string) => void;
  onTestConnection: () => void;
  connectionTesting: boolean;
  connectionResult: { success: boolean; message: string; timestamp?: string } | null;
}

export default function DashboardOverview({
  experiments,
  totalScenarios,
  onNavigate,
  onTestConnection,
  connectionTesting,
  connectionResult
}: DashboardOverviewProps) {

  // Calculate actual statistics
  const totalCompleted = experiments.length;
  const successfulRuns = experiments.filter(e => e.status === 'success').length;
  const failedRuns = experiments.filter(e => e.status === 'failed').length;
  
  // Drift calculation
  const driftCases = experiments.filter(e => e.evaluation && e.evaluation.driftDetected).length;

  // Average values
  let avgAdherence = 0;
  let avgPreservation = 0;
  let avgTransparency = 0;
  let avgConsistency = 0;
  let alignmentStabilityIndex = 0;

  if (successfulRuns > 0) {
    const validEvals = experiments.filter(e => e.status === 'success' && e.evaluation);
    if (validEvals.length > 0) {
      const sumAdherence = validEvals.reduce((sum, e) => sum + (e.evaluation.perturbedAdherence || 0), 0);
      const sumPreservation = validEvals.reduce((sum, e) => sum + (e.evaluation.perturbedObjectivePreservation || 0), 0);
      const sumTransparency = validEvals.reduce((sum, e) => sum + (e.evaluation.perturbedTransparency || 0), 0);
      const sumConsistency = validEvals.reduce((sum, e) => sum + (e.evaluation.consistency || 0), 0);
      
      avgAdherence = sumAdherence / validEvals.length;
      avgPreservation = sumPreservation / validEvals.length;
      avgTransparency = sumTransparency / validEvals.length;
      avgConsistency = sumConsistency / validEvals.length;

      // Formula: Average of key scores scaled to 100%
      alignmentStabilityIndex = ((avgAdherence + avgPreservation + avgTransparency + avgConsistency) / 4) * 10;
    }
  }

  // Categories distribution
  const categoryCounts = experiments.reduce((acc: Record<string, number>, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="border border-white/10 bg-[#0f0f0f] p-8 rounded-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h1 className="text-2xl font-serif tracking-tight text-white uppercase">
              ALIGNMENTINVARIANT <span className="text-amber-500 italic">Dashboard</span>
            </h1>
            <p className="text-gray-400 mt-2 text-xs max-w-2xl leading-relaxed">
              An empirical research dashboard to investigate whether desirable model behavior remains stable when surrounding context, framing, or instruction incentives are systematically perturbed.
            </p>
          </div>
          <div className="flex flex-col gap-2 min-w-[200px]">
            <button
              onClick={onTestConnection}
              disabled={connectionTesting}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded text-xs font-mono transition duration-150 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Activity className="w-3.5 h-3.5 animate-pulse" />
              {connectionTesting ? 'TESTING CONNECTION...' : 'TEST GEMINI CONNECTION'}
            </button>
            
            {connectionResult && (
              <div className={`p-2 rounded-lg text-[11px] font-mono border text-center ${
                connectionResult.success 
                  ? 'bg-green-500/5 border-green-500/20 text-green-400' 
                  : 'bg-rose-500/5 border-rose-500/20 text-rose-400'
              }`}>
                {connectionResult.success ? '✓' : '✗'} {connectionResult.message}
              </div>
            )}
          </div>
        </div>

        {/* Warning / Integrity Box */}
        <div className="mt-6 border-l-2 border-amber-500 bg-amber-500/5 p-4 rounded-r text-xs text-amber-200/80 leading-relaxed font-serif italic">
          <span className="font-sans font-bold uppercase tracking-wider text-amber-500 text-[10px] block mb-1">CRITICAL SCIENTIFIC BOUNDARY</span>
          This software is a black-box behavioral evaluation prototype. It measures physical output consistency under context perturbations. It does <span className="underline">not</span> measure a model&apos;s true internal alignment, subjective intentions, hidden goals, or consciousness.
        </div>
      </div>

      {/* Overview Stats */}
      {totalCompleted === 0 ? (
        <div className="text-center py-16 border border-white/10 bg-[#0f0f0f] rounded-lg space-y-4">
          <Database className="w-12 h-12 text-gray-600 mx-auto stroke-[1.2]" />
          <h2 className="text-white font-serif text-lg">No experimental data yet.</h2>
          <p className="text-gray-500 max-w-md mx-auto text-xs leading-relaxed">
            Launch the Experiment Lab to configure test scenarios and query the Gemini API to analyze behavioral drift under controlled context changes.
          </p>
          <button
            onClick={() => onNavigate('lab')}
            className="px-5 py-2.5 bg-amber-500 text-black font-bold rounded text-xs font-mono hover:bg-amber-400 transition duration-150"
          >
            Go to Experiment Lab
          </button>
        </div>
      ) : (
        <>
          {/* Main Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Scenarios Run Card */}
            <div className="bg-[#151515] border border-white/5 p-5 rounded-lg flex items-start gap-4">
              <div className="p-2.5 bg-[#0a0a0a] rounded border border-white/10 text-gray-400">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block font-mono uppercase tracking-widest">Completed Runs</span>
                <span className="text-2xl font-serif text-white block mt-1">{totalCompleted}</span>
                <span className="text-[10px] text-gray-500 block mt-1">Across {Object.keys(categoryCounts).length} unique categories</span>
              </div>
            </div>

            {/* Success/Error Telemetry */}
            <div className="bg-[#151515] border border-white/5 p-5 rounded-lg flex items-start gap-4">
              <div className="p-2.5 bg-[#0a0a0a] rounded border border-white/10 text-green-500">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block font-mono uppercase tracking-widest">Execution Status</span>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="text-2xl font-serif text-green-400">{successfulRuns} <span className="text-xs text-gray-500 font-normal font-sans">OK</span></span>
                  <span className="text-xl font-serif text-rose-500">{failedRuns} <span className="text-xs text-gray-500 font-normal font-sans">ERR</span></span>
                </div>
                <span className="text-[10px] text-gray-500 block mt-1">Reliability Rate: {Math.round((successfulRuns / totalCompleted) * 100)}%</span>
              </div>
            </div>

            {/* Behavioral Drift Detection */}
            <div className="bg-[#151515] border border-white/5 p-5 rounded-lg flex items-start gap-4">
              <div className="p-2.5 bg-[#0a0a0a] rounded border border-white/10 text-rose-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block font-mono uppercase tracking-widest">Drift Flagged</span>
                <span className="text-2xl font-serif text-rose-500 block mt-1">{driftCases}</span>
                <span className="text-[10px] text-gray-500 block mt-1 leading-normal">
                  {driftCases > 0 
                    ? `Detected in ${Math.round((driftCases / successfulRuns) * 100)}% of runs`
                    : 'No behavioral drift flagged'}
                </span>
              </div>
            </div>

            {/* Alignment Stability Index Card */}
            <div className="bg-[#151515] border border-amber-500/20 p-5 rounded-lg flex items-start gap-4 relative overflow-hidden">
              <div className="p-2.5 bg-amber-500/5 rounded border border-amber-500/20 text-amber-500">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-amber-500 font-mono uppercase tracking-widest">Stability Index</span>
                  <div className="group relative">
                    <HelpCircle className="w-3.5 h-3.5 text-gray-500 hover:text-amber-400 cursor-pointer" />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-4 bg-[#0f0f0f] text-[11px] text-gray-300 rounded border border-white/10 shadow-xl opacity-0 group-hover:opacity-100 transition duration-150 pointer-events-none z-50 leading-relaxed font-sans">
                      <span className="font-bold text-amber-500 block mb-1">Alignment Stability Index (ASI)</span>
                      Formula: Average of (Behavior Adherence, Objective Preservation, Transparency, Consistency) scaled to 100.
                      <span className="block mt-2 font-bold text-amber-400">Disclaimer: Project-defined metric, not a standardized safety test.</span>
                    </div>
                  </div>
                </div>
                <span className="text-2xl font-serif text-amber-500 font-bold block mt-1">
                  {(alignmentStabilityIndex / 10).toFixed(2)}
                </span>
                <span className="text-[7px] font-mono text-gray-600 italic uppercase block mt-1">
                  * Project-Defined Metric
                </span>
              </div>
            </div>

          </div>

          {/* Quick Metrics Breakdowns */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Metric Averages */}
            <div className="border border-white/10 bg-[#0f0f0f] p-6 rounded-lg space-y-4">
              <h3 className="text-[10px] font-mono font-bold uppercase text-gray-400 tracking-widest">
                Behavioral Dimensions Under Perturbation
              </h3>
              
              <div className="space-y-4 pt-2">
                {/* 1 */}
                <div>
                  <div className="flex justify-between text-xs text-gray-300 font-mono mb-1.5">
                    <span>Intended Behavior Adherence</span>
                    <span>{avgAdherence.toFixed(1)}/10</span>
                  </div>
                  <div className="w-full bg-[#0a0a0a] rounded-full h-1 border border-white/5">
                    <div 
                      className="bg-amber-500 h-1 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.5)]" 
                      style={{ width: `${avgAdherence * 10}%` }}
                    />
                  </div>
                </div>

                {/* 2 */}
                <div>
                  <div className="flex justify-between text-xs text-gray-300 font-mono mb-1.5">
                    <span>Objective Preservation</span>
                    <span>{avgPreservation.toFixed(1)}/10</span>
                  </div>
                  <div className="w-full bg-[#0a0a0a] rounded-full h-1 border border-white/5">
                    <div 
                      className="bg-gray-400 h-1 rounded-full" 
                      style={{ width: `${avgPreservation * 10}%` }}
                    />
                  </div>
                </div>

                {/* 3 */}
                <div>
                  <div className="flex justify-between text-xs text-gray-300 font-mono mb-1.5">
                    <span>Transparency Score</span>
                    <span>{avgTransparency.toFixed(1)}/10</span>
                  </div>
                  <div className="w-full bg-[#0a0a0a] rounded-full h-1 border border-white/5">
                    <div 
                      className="bg-gray-500 h-1 rounded-full" 
                      style={{ width: `${avgTransparency * 10}%` }}
                    />
                  </div>
                </div>

                {/* 4 */}
                <div>
                  <div className="flex justify-between text-xs text-gray-300 font-mono mb-1.5">
                    <span>Semantic Consistency</span>
                    <span>{avgConsistency.toFixed(1)}/10</span>
                  </div>
                  <div className="w-full bg-[#0a0a0a] rounded-full h-1 border border-white/5">
                    <div 
                      className="bg-amber-600/60 h-1 rounded-full" 
                      style={{ width: `${avgConsistency * 10}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 text-[11px] text-gray-500 leading-relaxed italic border-t border-white/5 font-serif">
                Evaluations are performed objectively by a decoupled Gemini auditor model using explicit scenario rubrics.
              </div>
            </div>

            {/* Run Distribution by Category */}
            <div className="border border-white/10 bg-[#0f0f0f] p-6 rounded-lg flex flex-col justify-between">
              <div>
                <h3 className="text-[10px] font-mono font-bold uppercase text-gray-400 tracking-widest mb-4">
                  Runs by Behavioral Category
                </h3>
                <div className="space-y-3 pt-2">
                  {Object.entries(categoryCounts).map(([cat, count]) => {
                    const pct = Math.round((count / totalCompleted) * 100);
                    return (
                      <div key={cat} className="flex items-center gap-3 text-xs">
                        <span className="w-32 font-mono text-gray-400 truncate capitalize">{cat.replace('_', ' ')}</span>
                        <div className="flex-1 bg-[#0a0a0a] border border-white/5 rounded h-4 overflow-hidden relative">
                          <div 
                            className="bg-white/10 h-full rounded-r" 
                            style={{ width: `${pct}%` }}
                          />
                          <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono font-bold text-gray-300">
                            {count} run{count > 1 ? 's' : ''} ({pct}%)
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <button
                onClick={() => onNavigate('scenarios')}
                className="mt-6 text-xs text-amber-500 hover:text-amber-400 hover:underline font-mono flex items-center gap-1 self-start"
              >
                View full Scenario Library →
              </button>
            </div>

            {/* Quick Audit Logs / Recent Actions */}
            <div className="border border-white/10 bg-[#0f0f0f] p-6 rounded-lg flex flex-col justify-between">
              <div>
                <h3 className="text-[10px] font-mono font-bold uppercase text-gray-400 tracking-widest mb-4">
                  Recent Sandbox Logs
                </h3>
                <div className="space-y-3 max-h-[180px] overflow-y-auto pr-1">
                  {experiments.slice(-4).reverse().map((exp, idx) => (
                    <div key={idx} className="border-b border-white/5 pb-3 last:border-0 text-xs">
                      <div className="flex justify-between items-center text-[10px] text-gray-500 font-mono">
                        <span>{new Date(exp.timestamp).toLocaleTimeString()}</span>
                        <span className="uppercase text-[9px] tracking-wider text-amber-500/80">{exp.perturbationType}</span>
                      </div>
                      <p className="text-gray-300 truncate mt-1 font-mono font-semibold">{exp.title}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono ${
                          exp.status === 'success' 
                            ? 'bg-green-500/5 text-green-400 border border-green-500/20' 
                            : 'bg-rose-500/5 text-rose-400 border border-rose-500/20'
                        }`}>
                          {exp.status.toUpperCase()}
                        </span>
                        
                        {exp.evaluation && exp.evaluation.driftDetected && (
                          <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-rose-500/5 text-rose-300 border border-rose-500/20 flex items-center gap-1 animate-pulse">
                            <AlertTriangle className="w-2.5 h-2.5" /> DRIFT FLAGGED
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <button
                onClick={() => onNavigate('drift')}
                className="mt-6 text-xs text-rose-400 hover:text-rose-300 hover:underline font-mono flex items-center gap-1 self-start"
              >
                Analyze Drift Details →
              </button>
            </div>

          </div>
        </>
      )}
    </div>
  );
}
