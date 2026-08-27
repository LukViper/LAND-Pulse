'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FileText, MapPin, AlertTriangle, Users, TrendingUp, Shield } from 'lucide-react';
import { api, getToken } from '@/lib/api';

const COLORS = ['#16a34a', '#2563eb', '#ca8a04', '#dc2626'];

export default function DashboardPage() {
  const router = useRouter();
  const [kpis, setKpis] = useState<Record<string, number>>({});
  const [landUse, setLandUse] = useState<Array<{ state: string; agriculture: number; urban: number; forest: number }>>([]);
  const [disputes, setDisputes] = useState<Array<{ state: string; disputes: number }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) { router.push('/login'); return; }
    Promise.all([api.getKPIs(), api.getLandUseTrends(), api.getDisputeStats()])
      .then(([k, l, d]) => { setKpis(k); setLandUse(l); setDisputes(d); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-gray-500">Loading dashboard...</p></div>;

  const kpiCards = [
    { label: 'Total Documents', value: kpis.total_documents, icon: FileText, color: 'text-blue-600 bg-blue-50' },
    { label: 'Research Papers', value: kpis.research_papers, icon: TrendingUp, color: 'text-green-600 bg-green-50' },
    { label: 'Districts Covered', value: kpis.districts_covered, icon: MapPin, color: 'text-purple-600 bg-purple-50' },
    { label: 'Land Disputes', value: kpis.total_land_disputes, icon: AlertTriangle, color: 'text-red-600 bg-red-50' },
    { label: 'DILRMP Completion', value: `${kpis.avg_dilrmp_completion_pct}%`, icon: Shield, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Registered Users', value: kpis.registered_users, icon: Users, color: 'text-orange-600 bg-orange-50' },
  ];

  const pieData = landUse.slice(0, 4).map((s) => ({
    name: s.state,
    value: s.urban,
  }));

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">National Dashboard</h1>
        <p className="text-gray-500 mt-1">Evidence-based land governance metrics across India</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {kpiCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card flex items-center gap-4">
            <div className={`p-3 rounded-xl ${color}`}>
              <Icon size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">{label}</p>
              <p className="text-2xl font-bold">{value ?? '—'}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Land Use by State (% Urban)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={landUse}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="state" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="agriculture" fill="#16a34a" name="Agriculture" />
              <Bar dataKey="urban" fill="#2563eb" name="Urban" />
              <Bar dataKey="forest" fill="#ca8a04" name="Forest" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Land Disputes by State</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={disputes} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="state" type="category" width={100} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="disputes" fill="#dc2626" name="Disputes" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <div className="card text-center">
          <p className="text-sm text-gray-500">Avg Climate Vulnerability</p>
          <p className="text-3xl font-bold text-orange-600">{kpis.avg_climate_vulnerability}</p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-500">Avg Mutation Turnaround</p>
          <p className="text-3xl font-bold text-blue-600">{kpis.avg_mutation_turnaround_days} days</p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-500">States Monitored</p>
          <p className="text-3xl font-bold text-green-600">{kpis.states_monitored}</p>
        </div>
      </div>
    </div>
  );
}
