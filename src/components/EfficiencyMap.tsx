import React, { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { mockEfficiencyData } from '../data/mockData';
import { formatNumber } from '../lib/utils';
import { Zap, PieChart as PieChartIcon, TrendingUp } from 'lucide-react';

const COLORS = ['#6366f1', '#f43f5e', '#10b981'];

export default function EfficiencyMap() {
  const lossData = useMemo(() => [
    { name: 'Copper Loss', value: mockEfficiencyData.reduce((acc, p) => acc + p.copperLoss, 0) },
    { name: 'Iron Loss', value: mockEfficiencyData.reduce((acc, p) => acc + p.ironLoss, 0) },
    { name: 'Mechanical Loss', value: mockEfficiencyData.reduce((acc, p) => acc + p.mechanicalLoss, 0) },
  ], []);

  // Simple grid for efficiency map
  const speeds = Array.from(new Set(mockEfficiencyData.map(d => d.speed))).sort((a, b) => a - b);
  const torques = Array.from(new Set(mockEfficiencyData.map(d => d.torque))).sort((a, b) => b - a);

  const getEfficiencyColor = (eff: number) => {
    if (eff > 95) return 'bg-emerald-500';
    if (eff > 90) return 'bg-emerald-400';
    if (eff > 85) return 'bg-emerald-300';
    if (eff > 80) return 'bg-amber-300';
    if (eff > 70) return 'bg-amber-400';
    return 'bg-rose-400';
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Efficiency Map Grid */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              <h3 className="font-semibold text-slate-800">Efficiency Map (%)</h3>
            </div>
          </div>
          <div className="relative overflow-x-auto">
            <div className="min-w-[400px]">
              <div className="grid grid-cols-[60px_1fr] gap-2">
                <div className="flex flex-col justify-between py-8 text-[10px] text-slate-400 font-mono">
                  {torques.map(t => <span key={t}>{t}Nm</span>)}
                </div>
                <div className="space-y-1">
                  <div className="grid grid-cols-11 gap-1 h-[240px]">
                    {mockEfficiencyData.map((d, i) => (
                      <div
                        key={i}
                        className={`rounded-sm transition-all hover:scale-110 cursor-help ${getEfficiencyColor(d.efficiency)}`}
                        title={`Speed: ${d.speed}rpm, Torque: ${d.torque}Nm, Eff: ${formatNumber(d.efficiency)}%`}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-11 gap-1 text-[10px] text-slate-400 font-mono text-center">
                    {speeds.map(s => <span key={s}>{s/1000}k</span>)}
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-8 flex justify-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-rose-400 rounded-sm"></div>
                <span className="text-[10px] text-slate-500">{"<70%"}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-amber-300 rounded-sm"></div>
                <span className="text-[10px] text-slate-500">80-85%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-300 rounded-sm"></div>
                <span className="text-[10px] text-slate-500">85-95%</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-500 rounded-sm"></div>
                <span className="text-[10px] text-slate-500">{">95%"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Loss Breakdown */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <PieChartIcon className="w-5 h-5 text-indigo-600" />
            <h3 className="font-semibold text-slate-800">Loss Analysis Breakdown</h3>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={lossData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {lossData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  formatter={(value: number) => [`${formatNumber(value)} W`, 'Loss']}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 p-4 bg-indigo-50 rounded-lg">
            <div className="flex items-start gap-3">
              <Zap className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-indigo-900">Optimization Insight</p>
                <p className="text-[11px] text-indigo-700 leading-relaxed mt-1">
                  Copper losses represent 40% of total losses. Consider increasing winding fill factor or using Litz wire to mitigate skin effect at high speeds.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
