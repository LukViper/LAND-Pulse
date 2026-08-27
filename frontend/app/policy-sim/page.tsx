'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FlaskConical } from 'lucide-react';
import { api, PolicySimResult, StateBaseline, getToken } from '@/lib/api';

const STATES = ['Maharashtra', 'Karnataka', 'Rajasthan', 'Odisha', 'Gujarat', 'Tamil Nadu'];

export default function PolicySimPage() {
  const router = useRouter();
  const [state, setState] = useState('Maharashtra');
  const [mutationDays, setMutationDays] = useState(15);
  const [digitalization, setDigitalization] = useState(95);
  const [baselines, setBaselines] = useState<Record<string, StateBaseline>>({});
  const [result, setResult] = useState<PolicySimResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!getToken()) router.push('/login');
    api.getStateBaselines().then((r) => setBaselines(r.states)).catch(console.error);
  }, [router]);

  useEffect(() => {
    const b = baselines[state];
    if (b) {
      setMutationDays(Math.round(b.avg_mutation_days));
      setDigitalization(Math.round(b.dilrmp_pct));
    }
  }, [state, baselines]);

  useEffect(() => {
    if (Object.keys(baselines).length) runSimulation();
  }, [state, baselines]);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await api.policySimulation(mutationDays, digitalization, state);
      setResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const baseline = baselines[state];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FlaskConical className="text-primary-600" /> Policy Simulation
        </h1>
        <p className="text-gray-500 mt-1">
          Calibrated to real state baselines from DoLR DILRMP 2025 and revenue court statistics
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">State & Parameters</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2">Select State</label>
              <select className="input" value={state} onChange={(e) => setState(e.target.value)}>
                {STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {baseline && (
              <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
                <p className="font-medium text-gray-700">Current baseline ({state})</p>
                <p>DILRMP: <strong>{baseline.dilrmp_pct}%</strong></p>
                <p>Mutation time: <strong>{baseline.avg_mutation_days} days</strong></p>
                <p>Disputes: <strong>{baseline.disputes_per_1000}/1000 parcels</strong></p>
                <p className="text-xs text-gray-400 mt-1">{baseline.source}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">
                Target Mutation Turnaround: <strong>{mutationDays} days</strong>
              </label>
              <input type="range" min="5" max="45" value={mutationDays} onChange={(e) => setMutationDays(+e.target.value)} className="w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Target Digitalization: <strong>{digitalization}%</strong>
              </label>
              <input type="range" min="50" max="100" value={digitalization} onChange={(e) => setDigitalization(+e.target.value)} className="w-full" />
            </div>
            <button onClick={runSimulation} className="btn-primary w-full" disabled={loading}>
              {loading ? 'Simulating...' : 'Run Simulation'}
            </button>
          </div>
        </div>

        {result && (
          <div className="lg:col-span-2 card">
            <h3 className="font-semibold mb-1">Projected Outcomes — {result.state}</h3>
            <p className="text-xs text-gray-400 mb-4">vs baseline: {result.baseline.disputes_per_1000} disputes/1000 @ {result.baseline.dilrmp_completion_pct}% digitization</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-red-50 rounded-xl">
                <p className="text-sm text-gray-500">Disputes/1000</p>
                <p className="text-2xl font-bold text-red-600">{result.outputs.projected_disputes_per_1000}</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-xl">
                <p className="text-sm text-gray-500">Reduction</p>
                <p className="text-2xl font-bold text-green-600">{result.outputs.dispute_reduction_pct}%</p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-gray-500">Efficiency</p>
                <p className="text-2xl font-bold text-blue-600">{result.outputs.administrative_efficiency_pct}%</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-xl">
                <p className="text-sm text-gray-500">Satisfaction</p>
                <p className="text-2xl font-bold text-purple-600">{result.outputs.citizen_satisfaction_index}</p>
              </div>
            </div>

            <p className="text-sm text-primary-700 mt-4 font-medium">
              Est. {result.outputs.estimated_annual_disputes_prevented.toLocaleString()} land disputes prevented annually
            </p>

            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-500 mb-3">12-Month Dispute Rate Projection (per 1000 parcels)</h4>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={result.timeline_months}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis domain={['auto', 'auto']} />
                  <Tooltip />
                  <Line type="monotone" dataKey="disputes" stroke="#dc2626" strokeWidth={2} dot={false} name="Disputes/1000" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 pt-4 border-t">
              <p className="text-xs text-gray-400">Data sources: {result.data_sources.join(' · ')}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
