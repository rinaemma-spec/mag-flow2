import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { mockWaveformData } from '../data/mockData';
import { formatNumber, getErrorColor, cn } from '../lib/utils';
import { Activity, Settings2, Download, Save } from 'lucide-react';
import { ComparisonData } from '../types';

interface HarmonizerViewProps {
  data: ComparisonData[];
  onDataChange: (newData: ComparisonData[]) => void;
  onRefresh: () => void;
}

export default function HarmonizerView({ data, onDataChange, onRefresh }: HarmonizerViewProps) {
  const [phaseShift, setPhaseShift] = useState(0);

  const handleInputChange = (index: number, field: 'feaValue' | 'testValue', value: string) => {
    const newData = [...data];
    const numValue = parseFloat(value) || 0;
    newData[index] = {
      ...newData[index],
      [field]: numValue,
    };
    
    // Recalculate error: ((Test - FEA) / FEA) * 100
    const fea = newData[index].feaValue;
    const test = newData[index].testValue;
    newData[index].error = fea !== 0 ? parseFloat(((test - fea) / fea * 100).toFixed(2)) : 0;
    
    onDataChange(newData);
  };

  const shiftedWaveform = mockWaveformData.map((p, i) => {
    const shiftedIndex = (i + phaseShift + 360) % 360;
    return {
      ...p,
      testVoltageShifted: mockWaveformData[shiftedIndex].testVoltage,
    };
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Editable Key Parameter Comparison Table */}
        <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Settings2 className="w-5 h-5 text-indigo-600" />
              <h3 className="font-semibold text-slate-800">Parameter Input</h3>
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Manual Entry</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400">
                  <th className="text-left pb-2 font-medium">Parameter</th>
                  <th className="text-right pb-2 font-medium">FEA</th>
                  <th className="text-right pb-2 font-medium">Test</th>
                  <th className="text-right pb-2 font-medium w-20">Err (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {data.map((item, idx) => (
                  <tr key={item.parameter} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-2 text-slate-700 font-medium text-xs leading-tight pr-2">
                      {item.parameter}
                      <span className="block text-[9px] text-slate-400 font-normal">{item.unit}</span>
                    </td>
                    <td className="py-2 text-right">
                      <input
                        type="number"
                        value={item.feaValue}
                        onChange={(e) => handleInputChange(idx, 'feaValue', e.target.value)}
                        className="w-16 px-1.5 py-1 bg-slate-50 border border-slate-200 rounded text-right text-xs focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                      />
                    </td>
                    <td className="py-2 text-right">
                      <input
                        type="number"
                        value={item.testValue}
                        onChange={(e) => handleInputChange(idx, 'testValue', e.target.value)}
                        className="w-16 px-1.5 py-1 bg-slate-50 border border-slate-200 rounded text-right text-xs focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                      />
                    </td>
                    <td className={cn("py-2 text-right font-bold text-xs tabular-nums", getErrorColor(item.error))}>
                      {item.error > 0 ? `+${item.error}` : item.error}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 flex gap-2">
            <button 
              onClick={onRefresh}
              className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              Update Analysis
            </button>
            <button className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:bg-slate-100 transition-colors">
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Waveform Alignment */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-600" />
              <h3 className="font-semibold text-slate-800">Waveform Alignment (Back-EMF)</h3>
            </div>
            <div className="flex items-center gap-4">
              <label className="text-xs text-slate-500 font-medium">Phase Shift: {phaseShift}°</label>
              <input
                type="range"
                min="-180"
                max="180"
                value={phaseShift}
                onChange={(e) => setPhaseShift(parseInt(e.target.value))}
                className="w-32 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={shiftedWaveform}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="angle" 
                  tick={{ fontSize: 12, fill: '#64748b' }} 
                  axisLine={false} 
                  tickLine={false}
                  ticks={[0, 90, 180, 270, 360]}
                  label={{ value: 'Angle (deg)', position: 'insideBottom', offset: -5, fontSize: 12 }}
                />
                <YAxis 
                  tick={{ fontSize: 12, fill: '#64748b' }} 
                  axisLine={false} 
                  tickLine={false}
                  label={{ value: 'Voltage (V)', angle: -90, position: 'insideLeft', fontSize: 12 }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Line 
                  type="monotone" 
                  dataKey="feaVoltage" 
                  stroke="#6366f1" 
                  strokeWidth={2} 
                  dot={false} 
                  name="FEA Simulation" 
                />
                <Line 
                  type="monotone" 
                  dataKey="testVoltageShifted" 
                  stroke="#f43f5e" 
                  strokeWidth={2} 
                  strokeDasharray="5 5"
                  dot={false} 
                  name="Test Measurement" 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
