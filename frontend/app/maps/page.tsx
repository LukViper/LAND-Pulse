'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Layers } from 'lucide-react';
import { api, DistrictDetail, getToken } from '@/lib/api';

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false });

const LAYERS = [
  { id: 'all', label: 'All Metrics' },
  { id: 'disputes', label: 'Land Disputes (Revenue Courts)' },
  { id: 'climate', label: 'Climate Vulnerability (CEEW)' },
  { id: 'dilrmp', label: 'DILRMP Digitization %' },
  { id: 'land_use', label: 'Urban Land Use (Bhuvan LULC)' },
];

export default function MapsPage() {
  const router = useRouter();
  const [layer, setLayer] = useState('disputes');
  const [selected, setSelected] = useState<DistrictDetail | null>(null);

  useEffect(() => {
    if (!getToken()) router.push('/login');
  }, [router]);

  const handleDistrictClick = async (code: string) => {
    try {
      const detail = await api.getDistrictDetail(code);
      setSelected(detail);
    } catch {
      setSelected(null);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Layers className="text-primary-600" /> GIS Dashboard
        </h1>
        <p className="text-gray-500 mt-1">
          Real district boundaries (GADM) with DoLR, Bhuvan LULC &amp; climate vulnerability data — 21 districts across 6 states
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {LAYERS.map((l) => (
          <button
            key={l.id}
            onClick={() => setLayer(l.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              layer === l.id ? 'bg-primary-700 text-white' : 'bg-white border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>

      <MapView layer={layer} onDistrictClick={handleDistrictClick} height="550px" />

      {selected && (
        <div className="card mt-6">
          <h3 className="font-semibold text-lg">{selected.district_name}, {selected.state_name}</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div>
              <p className="text-sm text-gray-500">Disputes</p>
              <p className="text-xl font-bold text-red-600">{selected.dispute_count}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">DILRMP Completion</p>
              <p className="text-xl font-bold text-green-600">{selected.dilrmp_completion_pct}%</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Climate Risk</p>
              <p className="text-xl font-bold text-orange-600">{selected.climate_vulnerability_index}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Mutation Days</p>
              <p className="text-xl font-bold text-blue-600">{selected.mutation_turnaround_days}</p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm font-medium text-gray-500 mb-2">Land Use Distribution</p>
            <div className="flex gap-4">
              <span className="text-sm">Agriculture: <strong>{selected.land_use.agriculture_pct}%</strong></span>
              <span className="text-sm">Urban: <strong>{selected.land_use.urban_pct}%</strong></span>
              <span className="text-sm">Forest: <strong>{selected.land_use.forest_pct}%</strong></span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
