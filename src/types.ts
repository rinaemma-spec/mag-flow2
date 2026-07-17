/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MotorParameters {
  kt: number; // Torque Constant (Nm/Arms)
  ke: number; // Back-EMF Constant (Vpk/krpm)
  resistance: number; // Phase Resistance (Ohm)
  ld: number; // d-axis inductance (mH)
  lq: number; // q-axis inductance (mH)
}

export interface ComparisonData {
  parameter: string;
  feaValue: number;
  testValue: number;
  unit: string;
  error: number;
}

export interface WaveformPoint {
  angle: number;
  feaVoltage: number;
  testVoltage: number;
}

export interface EfficiencyPoint {
  speed: number; // rpm
  torque: number; // Nm
  efficiency: number; // %
  copperLoss: number;
  ironLoss: number;
  mechanicalLoss: number;
}

export interface DesignRevision {
  id: string;
  version: string;
  date: string;
  author: string;
  notes: string;
  status: 'Pass' | 'Fail' | 'Pending';
}

export interface AnalysisInsight {
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
}
