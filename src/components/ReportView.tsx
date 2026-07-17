import React from 'react';
import { mockRevisions, mockComparisonData } from '../data/mockData';
import { cn } from '../lib/utils';
import { FileText, GitBranch, AlertCircle, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function ReportView() {
  const failingParams = mockComparisonData.filter(d => Math.abs(d.error) > 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revision History */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <GitBranch className="w-5 h-5 text-indigo-600" />
              <h3 className="font-semibold text-slate-800">Design Lineage & Revisions</h3>
            </div>
            <div className="relative space-y-4 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
              {mockRevisions.map((rev, idx) => (
                <div key={rev.id} className="relative pl-10">
                  <div className={cn(
                    "absolute left-2 top-2 w-4 h-4 rounded-full border-2 border-white shadow-sm ring-2",
                    rev.status === 'Pass' ? 'bg-emerald-500 ring-emerald-100' : 
                    rev.status === 'Fail' ? 'bg-rose-500 ring-rose-100' : 'bg-amber-500 ring-amber-100'
                  )} />
                  <div className="p-4 rounded-lg border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all cursor-pointer group">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-bold text-slate-800 flex items-center gap-2">
                        {rev.version}
                        <span className="text-[10px] font-medium px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded uppercase tracking-wider">
                          {rev.author}
                        </span>
                      </h4>
                      <span className="text-xs text-slate-400">{rev.date}</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{rev.notes}</p>
                    <div className="mt-3 flex items-center gap-4">
                       <button className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                         View Details <ArrowRight className="w-3 h-3" />
                       </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 p-6 rounded-xl text-white shadow-lg overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full -mr-32 -mt-32 blur-3xl" />
            <div className="relative">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-indigo-400" />
                <h3 className="font-semibold">Automated Report Generator</h3>
              </div>
              <p className="text-slate-400 text-sm mb-6">Generate standard engineering review documents including all FEA/Test correlation plots and sensitivity summaries.</p>
              <div className="grid grid-cols-2 gap-4">
                <button className="py-2.5 bg-white text-slate-900 rounded-lg text-sm font-bold hover:bg-slate-100 transition-colors">
                  Export PDF Report
                </button>
                <button className="py-2.5 bg-white/10 text-white border border-white/20 rounded-lg text-sm font-bold hover:bg-white/20 transition-colors">
                  Generate PPTX
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Pass/Fail Checker */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="w-5 h-5 text-indigo-600" />
              <h3 className="font-semibold text-slate-800">Compliance Check</h3>
            </div>
            
            <div className="space-y-4">
              <div className={cn(
                "p-4 rounded-lg flex items-center gap-3",
                failingParams.length > 0 ? "bg-rose-50 border border-rose-100" : "bg-emerald-50 border border-emerald-100"
              )}>
                {failingParams.length > 0 ? (
                  <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                )}
                <div>
                  <p className={cn("font-bold text-sm", failingParams.length > 0 ? "text-rose-900" : "text-emerald-900")}>
                    {failingParams.length > 0 ? "Non-Compliance Detected" : "Fully Compliant"}
                  </p>
                  <p className={cn("text-xs mt-0.5", failingParams.length > 0 ? "text-rose-700" : "text-emerald-700")}>
                    {failingParams.length > 0 ? `${failingParams.length} parameters exceed 5% error margin.` : "All parameters are within acceptable tolerance."}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Critical Failures</p>
                {failingParams.map(param => (
                  <div key={param.parameter} className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-100">
                    <span className="text-xs text-slate-700 font-medium">{param.parameter}</span>
                    <span className="text-xs font-bold text-rose-600">{param.error}%</span>
                  </div>
                ))}
                {failingParams.length === 0 && (
                  <p className="text-xs text-slate-400 italic">None</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-indigo-600 p-6 rounded-xl text-white shadow-lg">
            <h4 className="font-bold mb-2">Sensitivity Summary</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-indigo-200">Magnet Thickness</span>
                <span className="font-mono text-emerald-400">+12% Torque</span>
              </div>
              <div className="w-full bg-indigo-900/50 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-400 h-full w-[70%]" />
              </div>
              
              <div className="flex justify-between items-center text-xs">
                <span className="text-indigo-200">Slot Opening</span>
                <span className="font-mono text-rose-400">-5% Cogging</span>
              </div>
              <div className="w-full bg-indigo-900/50 h-1.5 rounded-full overflow-hidden">
                <div className="bg-rose-400 h-full w-[40%]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
