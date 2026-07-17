import { ComparisonData, WaveformPoint, EfficiencyPoint, DesignRevision } from '../types';

export const mockComparisonData: ComparisonData[] = [
  { parameter: 'Kt (Torque Constant)', feaValue: 1.25, testValue: 1.21, unit: 'Nm/Arms', error: -3.2 },
  { parameter: 'Ke (Back-EMF Constant)', feaValue: 42.5, testValue: 41.8, unit: 'Vpk/krpm', error: -1.6 },
  { parameter: 'Phase Resistance', feaValue: 0.15, testValue: 0.158, unit: 'Ohm', error: 5.3 },
  { parameter: 'Ld Inductance', feaValue: 0.42, testValue: 0.39, unit: 'mH', error: -7.1 },
  { parameter: 'Lq Inductance', feaValue: 1.15, testValue: 1.08, unit: 'mH', error: -6.1 },
];

export const mockWaveformData: WaveformPoint[] = Array.from({ length: 361 }, (_, i) => {
  const angle = i;
  const rad = (angle * Math.PI) / 180;
  // Simulating a slightly distorted sine wave for Back-EMF
  const base = Math.sin(rad) + 0.05 * Math.sin(3 * rad);
  return {
    angle,
    feaVoltage: 100 * base,
    testVoltage: 98 * (Math.sin(rad - 0.02) + 0.04 * Math.sin(3 * rad - 0.01)),
  };
});

export const mockEfficiencyData: EfficiencyPoint[] = [];
for (let speed = 0; speed <= 10000; speed += 1000) {
  for (let torque = 0; torque <= 100; torque += 10) {
    const power = (2 * Math.PI * speed * torque) / 60000; // kW
    const losses = 0.05 * power + 0.2 + (torque / 100) ** 2 * 0.5 + (speed / 10000) ** 2 * 0.3;
    const efficiency = power > 0 ? (power / (power + losses)) * 100 : 0;
    
    mockEfficiencyData.push({
      speed,
      torque,
      efficiency: Math.min(98.5, Math.max(0, efficiency)),
      copperLoss: 0.4 * losses,
      ironLoss: 0.3 * losses,
      mechanicalLoss: 0.3 * losses,
    });
  }
}

export const mockRevisions: DesignRevision[] = [
  { id: '1', version: 'V1.0', date: '2026-06-01', author: 'Dr. Kim', notes: 'Initial design based on N42UH magnets.', status: 'Fail' },
  { id: '2', version: 'V1.1', date: '2026-06-15', author: 'Dr. Kim', notes: 'Optimized slot opening for cogging torque reduction.', status: 'Pending' },
  { id: '3', version: 'V1.2', date: '2026-07-10', author: 'Lee S.H.', notes: 'Changed winding layout to 12 slots 10 poles.', status: 'Pass' },
];
