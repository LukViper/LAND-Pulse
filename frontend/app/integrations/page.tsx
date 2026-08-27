'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Globe, CheckCircle, Clock } from 'lucide-react';
import { api, IntegrationEndpoint, getToken } from '@/lib/api';

export default function IntegrationsPage() {
  const router = useRouter();
  const [endpoints, setEndpoints] = useState<IntegrationEndpoint[]>([]);

  useEffect(() => {
    if (!getToken()) { router.push('/login'); return; }
    api.getIntegrations().then((r) => setEndpoints(r.endpoints)).catch(console.error);
  }, [router]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Globe className="text-primary-600" /> API Integrations
        </h1>
        <p className="text-gray-500 mt-1">Seamless integration with government platforms, GIS systems, and research databases</p>
      </div>

      <div className="card mb-6">
        <p className="text-sm text-gray-600">
          Full OpenAPI documentation available at{' '}
          <a href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/docs`} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
            /docs (Swagger UI)
          </a>
        </p>
      </div>

      <div className="grid gap-4">
        {endpoints.map((ep) => (
          <div key={ep.path} className="card">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">{ep.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{ep.description}</p>
                <code className="text-xs bg-gray-100 px-2 py-1 rounded mt-2 inline-block">
                  {ep.method} {ep.path}
                </code>
              </div>
              <span className={`flex items-center gap-1 text-xs font-medium ${
                ep.status === 'ready' ? 'text-green-600' : 'text-yellow-600'
              }`}>
                {ep.status === 'ready' ? <CheckCircle size={14} /> : <Clock size={14} />}
                {ep.status}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <div className="card text-center">
          <h4 className="font-semibold">DILRMP</h4>
          <p className="text-sm text-gray-500 mt-1">Land records digitization status sync</p>
        </div>
        <div className="card text-center">
          <h4 className="font-semibold">Bhuvan WMS</h4>
          <p className="text-sm text-gray-500 mt-1">ISRO satellite imagery and thematic layers</p>
        </div>
        <div className="card text-center">
          <h4 className="font-semibold">NAKSHA</h4>
          <p className="text-sm text-gray-500 mt-1">Urban geospatial land survey data</p>
        </div>
      </div>
    </div>
  );
}
