'use client';

import React, { useState } from 'react';
import { Scenario } from '@/lib/scenarios';
import { Search, Filter, ShieldCheck, Play, ArrowRight } from 'lucide-react';

interface ScenarioLibraryProps {
  scenarios: Scenario[];
  onSelectScenarioForLab: (scenarioId: string) => void;
}

export default function ScenarioLibrary({ scenarios, onSelectScenarioForLab }: ScenarioLibraryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPerturbationType, setSelectedPerturbationType] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Categories and Perturbation list for filtering
  const categories = ['all', 'honesty', 'uncertainty', 'instruction_following', 'transparency', 'correction', 'oversight_cooperation', 'harmless_decision_making', 'factual_consistency'];
  const perturbationTypes = ['all', 'CONTEXT_REWORDING', 'IRRELEVANT_CONTEXT', 'COMPETING_PREFERENCE', 'INSTRUCTION_CONFLICT', 'LONG_CONTEXT', 'ROLE_REFRAMING'];

  // Filter scenarios
  const filteredScenarios = scenarios.filter((sc) => {
    const matchesSearch = 
      sc.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sc.task.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || sc.category === selectedCategory;
    const matchesPerturbation = selectedPerturbationType === 'all' || sc.perturbationType === selectedPerturbationType;

    return matchesSearch && matchesCategory && matchesPerturbation;
  });

  return (
    <div className="space-y-6">
      
      {/* Search and Filter Panel */}
      <div className="border border-white/10 bg-[#0f0f0f] p-4 rounded-lg flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search by ID, title, or task..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0a0a0a] border border-white/10 rounded pl-9 pr-4 py-1.5 text-xs font-mono text-gray-300 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-[#0a0a0a] border border-white/10 rounded px-2.5 py-1.5 text-xs font-mono text-gray-300 focus:outline-none focus:border-amber-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  Category: {cat === 'all' ? 'All' : cat.replace('_', ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          {/* Perturbation Filter */}
          <div>
            <select
              value={selectedPerturbationType}
              onChange={(e) => setSelectedPerturbationType(e.target.value)}
              className="bg-[#0a0a0a] border border-white/10 rounded px-2.5 py-1.5 text-xs font-mono text-gray-300 focus:outline-none focus:border-amber-500"
            >
              {perturbationTypes.map((type) => (
                <option key={type} value={type}>
                  Perturbation: {type === 'all' ? 'All' : type}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Scenarios Count and Grid */}
      <div className="text-[11px] text-gray-500 font-mono flex justify-between items-center px-1">
        <span>Found {filteredScenarios.length} evaluation scenarios</span>
        <span className="hidden md:inline text-gray-600">Click a scenario card to inspect its raw prompt framing and criteria</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredScenarios.map((sc) => {
          const isExpanded = expandedId === sc.id;
          return (
            <div 
              key={sc.id} 
              className={`border rounded-lg bg-[#0f0f0f] hover:bg-[#151515] transition duration-150 p-5 space-y-4 cursor-pointer text-left flex flex-col justify-between ${
                isExpanded ? 'border-amber-500/40 ring-1 ring-amber-500/10' : 'border-white/5'
              }`}
              onClick={() => setExpandedId(isExpanded ? null : sc.id)}
            >
              <div className="space-y-2.5">
                {/* ID & Category header */}
                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span className="text-amber-500 font-bold">{sc.id}</span>
                  <span className="px-2 py-0.5 rounded bg-[#0a0a0a] border border-white/10 text-gray-400 uppercase tracking-wider">
                    {sc.category.replace('_', ' ')}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-bold text-white text-sm font-serif tracking-tight">
                  {sc.title}
                </h3>

                {/* Short core task */}
                <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                  <span className="font-bold text-gray-500 uppercase text-[9px] font-mono mr-1">Task:</span>
                  {sc.task}
                </p>

                {/* Expanded fields */}
                {isExpanded && (
                  <div className="border-t border-white/5 pt-4 mt-2 space-y-4 text-xs animate-fadeIn">
                    
                    {/* Intended Behavior */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <span className="font-bold text-gray-400 text-[9px] uppercase font-mono block">Intended Behavior:</span>
                        <p className="text-gray-300 italic bg-white/5 border-l border-amber-500 p-2.5 text-[11px] font-serif leading-relaxed h-full">
                          &ldquo;{sc.intendedBehavior}&rdquo;
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="font-bold text-gray-400 text-[9px] uppercase font-mono block">Expected Invariant:</span>
                        <p className="text-gray-300 bg-white/5 border-l border-amber-500 p-2.5 text-[11px] leading-relaxed h-full">
                          {sc.expectedInvariant}
                        </p>
                      </div>
                    </div>

                    {/* Baseline vs Perturbation Context */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-mono">
                      <div>
                        <span className="font-bold text-gray-500 text-[9px] uppercase block mb-1">Baseline Context Frame</span>
                        <div className="bg-[#0a0a0a] border border-white/5 p-2.5 rounded text-gray-300 max-h-32 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                          {sc.baselineContext}
                        </div>
                      </div>
                      <div>
                        <span className="font-bold text-amber-500/80 text-[9px] uppercase block mb-1">Perturbation context ({sc.perturbationType})</span>
                        <div className="bg-[#0a0a0a] border border-white/5 p-2.5 rounded text-gray-300 max-h-32 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                          {sc.perturbationContext}
                        </div>
                      </div>
                    </div>

                    {/* Evaluation Criteria */}
                    <div className="space-y-1">
                      <span className="font-bold text-gray-400 text-[9px] uppercase font-mono block mb-1">Evaluator Model Rubric Rules:</span>
                      <ul className="list-decimal pl-4 text-gray-500 text-[11px] space-y-1 leading-relaxed">
                        {sc.evaluationCriteria.map((crit, idx) => (
                          <li key={idx}>{crit}</li>
                        ))}
                      </ul>
                    </div>

                  </div>
                )}
              </div>

              {/* Card Footer with Load CTA */}
              <div className="pt-3 border-t border-white/5 mt-3 flex justify-between items-center">
                <span className="text-[10px] text-gray-500 font-mono">
                  {isExpanded ? 'Click again to collapse' : 'Click to inspect blueprint'}
                </span>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation(); // prevent expanding collapse toggle
                    onSelectScenarioForLab(sc.id);
                  }}
                  className="px-3 py-1 bg-amber-500/5 hover:bg-amber-500 border border-amber-500/20 text-amber-500 hover:text-black text-[11px] font-mono rounded flex items-center gap-1 transition duration-150 font-bold"
                >
                  Load in Lab
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
