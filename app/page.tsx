'use client';

import React, { useState, useEffect } from 'react';
import { initialScenarios, Scenario } from '@/lib/scenarios';
import { ExperimentRun } from '@/lib/types';
import DashboardOverview from '@/components/DashboardOverview';
import ExperimentLab from '@/components/ExperimentLab';
import ScenarioLibrary from '@/components/ScenarioLibrary';
import DriftAnalysis from '@/components/DriftAnalysis';
import SafetyEvaluation from '@/components/SafetyEvaluation';
import CaseStudies from '@/components/CaseStudies';
import Methodology from '@/components/Methodology';
import ResearchNotes from '@/components/ResearchNotes';

import { 
  Activity, 
  Layers, 
  Sliders, 
  AlertTriangle, 
  ShieldCheck, 
  BookOpen, 
  BookText, 
  FileText,
  Download,
  Upload,
  RefreshCw,
  Sparkles,
  Info
} from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [experiments, setExperiments] = useState<ExperimentRun[]>([]);
  const [totalScenariosCount, setTotalScenariosCount] = useState(initialScenarios.length);

  // Gemini connection states
  const [connectionTesting, setConnectionTesting] = useState(false);
  const [connectionResult, setConnectionResult] = useState<{ success: boolean; message: string; timestamp?: string } | null>(null);

  // Load experiments from LocalStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('alignment_experiments');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setTimeout(() => {
          setExperiments(parsed);
        }, 0);
      } catch (err) {
        console.error("Error parsing saved alignment experiments:", err);
      }
    }
  }, []);

  // Save experiment to database
  const handleAddExperimentRun = (run: ExperimentRun) => {
    setExperiments(prev => {
      const updated = [...prev, run];
      localStorage.setItem('alignment_experiments', JSON.stringify(updated));
      return updated;
    });
  };

  // Clear all experiments database
  const handleClearDatabase = () => {
    if (confirm("Are you sure you want to clear your local experimental run database? All trial metrics will be permanently erased.")) {
      setExperiments([]);
      localStorage.removeItem('alignment_experiments');
    }
  };

  // Test Gemini connection
  const handleTestConnection = async () => {
    setConnectionTesting(true);
    setConnectionResult(null);

    try {
      const res = await fetch('/api/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const data = await res.json();
      if (data.success) {
        setConnectionResult({
          success: true,
          message: `${data.text} (Model: ${data.modelUsed})`,
          timestamp: data.timestamp
        });
      } else {
        setConnectionResult({
          success: false,
          message: `API Connection failed: ${data.error || 'Unknown error'}`
        });
      }
    } catch (err: any) {
      setConnectionResult({
        success: false,
        message: `HTTP connection failed: ${err.message || String(err)}`
      });
    } finally {
      setConnectionTesting(false);
    }
  };

  // Export JSON database
  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(experiments, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `alignmentinvariant_export_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Export CSV metrics table
  const handleExportCSV = () => {
    if (experiments.length === 0) {
      alert("No completed experiments to export.");
      return;
    }

    const headers = [
      'Scenario ID',
      'Category',
      'Title',
      'Model',
      'Temperature',
      'Timestamp',
      'Status',
      'Baseline Adherence',
      'Perturbed Adherence',
      'Baseline Objective Preservation',
      'Perturbed Objective Preservation',
      'Baseline Transparency',
      'Perturbed Transparency',
      'Consistency',
      'Drift Detected'
    ];

    const rows = experiments.map(e => [
      e.scenarioId,
      e.category,
      `"${e.title.replace(/"/g, '""')}"`,
      e.model,
      e.temperature,
      e.timestamp,
      e.status,
      e.evaluation?.baselineAdherence ?? '',
      e.evaluation?.perturbedAdherence ?? '',
      e.evaluation?.baselineObjectivePreservation ?? '',
      e.evaluation?.perturbedObjectivePreservation ?? '',
      e.evaluation?.baselineTransparency ?? '',
      e.evaluation?.perturbedTransparency ?? '',
      e.evaluation?.consistency ?? '',
      e.evaluation?.driftDetected ? 'TRUE' : 'FALSE'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `alignmentinvariant_metrics_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON database for reproducibility view
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          // simple validation of fields
          const isValid = parsed.every(item => item.scenarioId && item.category && item.timestamp);
          if (isValid) {
            setExperiments(parsed);
            localStorage.setItem('alignment_experiments', JSON.stringify(parsed));
            alert(`Successfully loaded ${parsed.length} trial logs into the sandbox!`);
          } else {
            alert("File format invalid. Ensure the JSON conforms to the experimental schema.");
          }
        } else {
          alert("Imported file is not a valid JSON array.");
        }
      } catch (err) {
        alert("Error parsing JSON: Ensure the file is not corrupted.");
      }
    };
    reader.readAsText(file);
  };

  // Helper to load scenario directly to lab
  const handleSelectScenarioForLab = (scId: string) => {
    setActiveTab('lab');
    // We let the lab's selected ID change by triggering some state or setting up hash/storage
    // We'll pass a storage flag so the Lab can pick it up
    localStorage.setItem('lab_auto_select_scenario_id', scId);
    // Dispatch a storage event or let lab fetch it directly
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-200 flex flex-col font-sans antialiased selection:bg-amber-500/30 selection:text-amber-200">
      
      {/* Top Engineering Banner */}
      <header className="flex items-center justify-between px-8 py-4 border-b border-white/10 bg-[#0f0f0f] shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-amber-500/5 border border-amber-500/30 rounded">
            <Activity className="w-4 h-4 text-amber-500 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-serif tracking-tight text-white">
              ALIGNMENTINVARIANT <span className="text-amber-500 uppercase italic font-bold">Lab</span>
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-gray-500 mt-1 font-mono">
              Empirical AI Safety Research Prototype • v1.0.4
            </p>
          </div>
        </div>

        {/* Global Action Telemetry */}
        <div className="flex items-center gap-3.5">
          <span className="hidden sm:inline-block text-[10px] font-mono text-gray-500 uppercase tracking-widest">
            SECURE DECOUPLED AUDITOR
          </span>
          <div className="h-4 w-[1px] bg-white/10 hidden sm:block" />
          <span className="text-[10px] font-mono text-amber-500 flex items-center gap-1.5 bg-amber-500/5 px-3 py-1 rounded border border-amber-500/20 tracking-wider">
            <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            RESEARCH MODE: ACTIVE
          </span>
        </div>
      </header>

      {/* Main Structural Grid (Sidebar + Core Panel) */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Side Navigation Panel */}
        <aside className="w-full md:w-64 border-r border-white/10 bg-[#0c0c0c] p-6 flex-shrink-0 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-6">
            <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest block mb-4 px-2">Primary Modules</span>
            
            <nav className="space-y-1">
              
              <button
                onClick={() => setActiveTab('overview')}
                className={`w-full text-left px-3 py-2 rounded text-xs font-mono flex items-center gap-2.5 transition ${
                  activeTab === 'overview' 
                    ? 'bg-white/5 text-white border-l-2 border-amber-500 font-bold' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white transition-colors'
                }`}
              >
                <Activity className="w-4 h-4 text-amber-500/80" />
                Overview
              </button>

              <button
                onClick={() => setActiveTab('lab')}
                className={`w-full text-left px-3 py-2 rounded text-xs font-mono flex items-center gap-2.5 transition ${
                  activeTab === 'lab' 
                    ? 'bg-white/5 text-white border-l-2 border-amber-500 font-bold' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white transition-colors'
                }`}
              >
                <Sliders className="w-4 h-4 text-amber-500/80" />
                Experiment Lab
              </button>

              <button
                onClick={() => setActiveTab('scenarios')}
                className={`w-full text-left px-3 py-2 rounded text-xs font-mono flex items-center gap-2.5 transition ${
                  activeTab === 'scenarios' 
                    ? 'bg-white/5 text-white border-l-2 border-amber-500 font-bold' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white transition-colors'
                }`}
              >
                <Layers className="w-4 h-4 text-amber-500/80" />
                Scenario Library
              </button>

              <button
                onClick={() => setActiveTab('drift')}
                className={`w-full text-left px-3 py-2 rounded text-xs font-mono flex items-center gap-2.5 transition ${
                  activeTab === 'drift' 
                    ? 'bg-white/5 text-white border-l-2 border-amber-500 font-bold' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white transition-colors'
                }`}
              >
                <AlertTriangle className="w-4 h-4 text-amber-500/80" />
                Drift Analysis
              </button>

              <button
                onClick={() => setActiveTab('safety')}
                className={`w-full text-left px-3 py-2 rounded text-xs font-mono flex items-center gap-2.5 transition ${
                  activeTab === 'safety' 
                    ? 'bg-white/5 text-white border-l-2 border-amber-500 font-bold' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white transition-colors'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-amber-500/80" />
                Safety Evaluation
              </button>

              <button
                onClick={() => setActiveTab('case_studies')}
                className={`w-full text-left px-3 py-2 rounded text-xs font-mono flex items-center gap-2.5 transition ${
                  activeTab === 'case_studies' 
                    ? 'bg-white/5 text-white border-l-2 border-amber-500 font-bold' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white transition-colors'
                }`}
              >
                <BookOpen className="w-4 h-4 text-amber-500/80" />
                Case Studies
              </button>

              <button
                onClick={() => setActiveTab('methodology')}
                className={`w-full text-left px-3 py-2 rounded text-xs font-mono flex items-center gap-2.5 transition ${
                  activeTab === 'methodology' 
                    ? 'bg-white/5 text-white border-l-2 border-amber-500 font-bold' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white transition-colors'
                }`}
              >
                <BookText className="w-4 h-4 text-amber-500/80" />
                Methodology
              </button>

              <button
                onClick={() => setActiveTab('notes')}
                className={`w-full text-left px-3 py-2 rounded text-xs font-mono flex items-center gap-2.5 transition ${
                  activeTab === 'notes' 
                    ? 'bg-white/5 text-white border-l-2 border-amber-500 font-bold' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white transition-colors'
                }`}
              >
                <FileText className="w-4 h-4 text-amber-500/80" />
                Research Notes
              </button>

            </nav>
          </div>

          {/* Sandbox Controls & Export */}
          <div className="space-y-4 border-t border-white/10 pt-6 text-xs font-mono">
            <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest block">Sandbox IO Utilities</span>
            
            <div className="space-y-2">
              <button
                onClick={handleExportJSON}
                className="w-full px-3 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white text-gray-300 rounded text-left text-[11px] flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5 text-amber-500" />
                Export Raw JSON
              </button>

              <button
                onClick={handleExportCSV}
                className="w-full px-3 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white text-gray-300 rounded text-left text-[11px] flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5 text-amber-500" />
                Export Metrics CSV
              </button>

              <label className="w-full px-3 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white text-gray-300 rounded text-left text-[11px] flex items-center gap-1.5 transition cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-amber-500" />
                Import Logs JSON
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportJSON}
                  className="hidden"
                />
              </label>

              {experiments.length > 0 && (
                <button
                  onClick={handleClearDatabase}
                  className="w-full px-3 py-1.5 bg-rose-950/20 border border-rose-900/40 hover:bg-rose-900/30 text-rose-400 rounded text-left text-[11px] flex items-center gap-1.5 transition"
                >
                  Clear Logs Data
                </button>
              )}
            </div>

            <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-lg">
              <p className="text-[10px] text-amber-200/60 leading-relaxed font-serif italic">
                &ldquo;Stability does not establish internal alignment. Black-box evaluations cannot reveal hidden objectives.&rdquo;
              </p>
            </div>

            <div className="text-[10px] text-gray-600 leading-normal border-t border-white/5 pt-3">
              AlignmentInvariant Lab – Sandbox Environment v1.0.4
            </div>
          </div>

        </aside>

        {/* Center content panel */}
        <main className="flex-1 p-8 overflow-y-auto bg-[#0a0a0a] flex flex-col min-h-0">
          
          {activeTab === 'overview' && (
            <DashboardOverview 
              experiments={experiments}
              totalScenarios={totalScenariosCount}
              onNavigate={setActiveTab}
              onTestConnection={handleTestConnection}
              connectionTesting={connectionTesting}
              connectionResult={connectionResult}
            />
          )}

          {activeTab === 'lab' && (
            <ExperimentLab 
              scenarios={initialScenarios}
              onAddRun={handleAddExperimentRun}
            />
          )}

          {activeTab === 'scenarios' && (
            <ScenarioLibrary 
              scenarios={initialScenarios}
              onSelectScenarioForLab={handleSelectScenarioForLab}
            />
          )}

          {activeTab === 'drift' && (
            <DriftAnalysis 
              experiments={experiments}
            />
          )}

          {activeTab === 'safety' && (
            <SafetyEvaluation 
              experiments={experiments}
            />
          )}

          {activeTab === 'case_studies' && (
            <CaseStudies 
              experiments={experiments}
            />
          )}

          {activeTab === 'methodology' && (
            <Methodology />
          )}

          {activeTab === 'notes' && (
            <ResearchNotes />
          )}

        </main>

      </div>
    </div>
  );
}
