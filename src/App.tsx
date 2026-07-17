/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Activity, 
  Zap, 
  FileChartColumn, 
  Bell, 
  Search,
  User,
  Settings,
  ChevronRight,
  BrainCircuit,
  Loader2
} from 'lucide-react';
import HarmonizerView from './components/HarmonizerView';
import EfficiencyMap from './components/EfficiencyMap';
import ReportView from './components/ReportView';
import { mockComparisonData } from './data/mockData';
import { AnalysisInsight, ComparisonData } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

type Tab = 'harmonizer' | 'efficiency' | 'reports';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('harmonizer');
  const [comparisonData, setComparisonData] = useState<ComparisonData[]>(mockComparisonData);
  const [insights, setInsights] = useState<AnalysisInsight[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const fetchInsights = async (retries = 5) => {
    setIsAnalyzing(true);
    try {
      console.log('Sending comparisonData for analysis:', comparisonData);
      const response = await fetch('/api/v1/analyze-motor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comparisonData }),
      });
      
      const contentType = response.headers.get('content-type');
      const isHtml = contentType && contentType.includes('text/html');

      if (isHtml || !response.ok) {
        const text = await response.text();
        console.warn('Server response content:', text.slice(0, 500));
        
        // Detect platform's "Starting Server" or proxy fallback or generic HTML errors
        const isStartupPage = text.includes('<title>Starting Server') || 
                            text.includes('<!doctype html>') || 
                            text.includes('<html');

        if (isStartupPage) {
          if (retries > 0) {
            console.warn(`Server is not ready (received HTML), retrying... (${retries} left)`);
            await new Promise(resolve => setTimeout(resolve, 2500));
            return fetchInsights(retries - 1);
          }
        }

        if (!response.ok) {
          if (contentType && contentType.includes('application/json')) {
            try {
              const errorData = JSON.parse(text);
              throw new Error(errorData.error || `Server returned ${response.status}`);
            } catch (e) {
              throw new Error(`Server returned error ${response.status}`);
            }
          }
          throw new Error(`Server returned non-JSON response (${response.status}).`);
        }
      }

      if (!contentType || !contentType.includes('application/json')) {
        if (retries > 0) {
          console.warn(`Expected JSON but got ${contentType}, retrying... (${retries} left)`);
          await new Promise(resolve => setTimeout(resolve, 2500));
          return fetchInsights(retries - 1);
        }
        throw new Error('Received invalid data format from server.');
      }

      const data = await response.json();
      setInsights(data.insights || []);
    } catch (error: any) {
      console.error('Analysis error:', error);
      setInsights([{
        title: 'System Notice',
        description: error.message || 'Connectivity issue. Ensure API key is set.',
        severity: 'medium'
      }]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  const navItems = [
    { id: 'harmonizer', label: 'FEA-Test Harmonizer', icon: Activity },
    { id: 'efficiency', label: 'Efficiency Mapper', icon: Zap },
    { id: 'reports', label: 'Design Reports', icon: FileChartColumn },
  ];

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <Zap className="w-6 h-6" fill="currentColor" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">Mag-Flow</h1>
              <p className="text-[10px] text-indigo-600 font-bold tracking-widest uppercase">Intelligence Suite</p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as Tab)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all group",
                  activeTab === item.id 
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-100" 
                    : "text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
                )}
              >
                <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-white" : "text-slate-400 group-hover:text-indigo-600")} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-100">
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">System Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-medium text-slate-600">Local Engine Active</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4 text-slate-400">
            <LayoutDashboard className="w-5 h-5" />
            <ChevronRight className="w-4 h-4" />
            <span className="text-sm font-medium text-slate-600 capitalize">{activeTab}</span>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search datasets..." 
                className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-full text-xs w-64 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <button className="relative p-2 text-slate-400 hover:text-indigo-600 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
            </button>
            <div className="h-8 w-px bg-slate-200 mx-2" />
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-bold text-slate-700">Dr. Emma Rina</p>
                <p className="text-[10px] text-slate-400">Chief Design Engineer</p>
              </div>
              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center border border-slate-200">
                <User className="w-5 h-5 text-slate-500" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* AI Insights Bar */}
            <div className="bg-white p-1 rounded-2xl border border-slate-200 shadow-sm flex items-stretch">
              <div className="bg-indigo-600 rounded-xl px-6 flex items-center gap-3 text-white">
                <BrainCircuit className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-widest">AI Analyst</span>
              </div>
              <div className="flex-1 px-6 py-3 flex items-center gap-6 overflow-hidden">
                {isAnalyzing ? (
                  <div className="flex items-center gap-2 text-slate-400 text-sm italic">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing FEA-Test correlation...
                  </div>
                ) : (
                  <div className="flex gap-8 animate-in fade-in slide-in-from-left-4 duration-1000">
                    {insights.map((insight, i) => (
                      <div key={i} className="flex flex-col min-w-[200px]">
                        <span className={cn(
                          "text-[9px] font-bold uppercase tracking-tighter mb-0.5",
                          insight.severity === 'high' ? 'text-rose-500' : 'text-indigo-500'
                        )}>
                          {insight.title}
                        </span>
                        <span className="text-xs text-slate-600 line-clamp-1 truncate w-full">{insight.description}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button 
                onClick={fetchInsights}
                className="px-4 text-xs font-bold text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
              >
                Refresh
              </button>
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'harmonizer' && (
                  <HarmonizerView 
                    data={comparisonData} 
                    onDataChange={setComparisonData}
                    onRefresh={() => fetchInsights()}
                  />
                )}
                {activeTab === 'efficiency' && <EfficiencyMap />}
                {activeTab === 'reports' && <ReportView />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
