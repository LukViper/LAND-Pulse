'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Link2 } from 'lucide-react';
import { api, AuditLog, getToken } from '@/lib/api';

export default function AuditPage() {
  const router = useRouter();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!getToken()) { router.push('/login'); return; }
    api.getAuditLogs()
      .then(setLogs)
      .catch((e) => setError(e.message));
  }, [router]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Shield className="text-primary-600" /> Audit Trail
        </h1>
        <p className="text-gray-500 mt-1">Immutable security audit log with blockchain-verified document provenance</p>
      </div>

      <div className="card mb-6 bg-primary-50 border-primary-200">
        <div className="flex items-start gap-3">
          <Link2 className="text-primary-700 mt-1" size={20} />
          <div>
            <h3 className="font-semibold text-primary-900">Blockchain Hash Anchoring</h3>
            <p className="text-sm text-primary-700 mt-1">
              Every document upload generates a SHA-256 hash anchored to an immutable ledger (Polygon Amoy testnet).
              This ensures tamper-proof provenance for land governance records.
            </p>
          </div>
        </div>
      </div>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="pb-3 font-medium text-gray-500">Timestamp</th>
              <th className="pb-3 font-medium text-gray-500">Action</th>
              <th className="pb-3 font-medium text-gray-500">Resource</th>
              <th className="pb-3 font-medium text-gray-500">Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-b border-gray-50">
                <td className="py-3 text-gray-500">{new Date(log.created_at).toLocaleString()}</td>
                <td className="py-3"><span className="badge bg-gray-100 text-gray-700">{log.action}</span></td>
                <td className="py-3 text-gray-600">{log.resource_type}/{log.resource_id}</td>
                <td className="py-3 text-gray-500 text-xs font-mono max-w-md truncate">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {logs.length === 0 && !error && <p className="text-gray-500 py-4">No audit logs yet.</p>}
      </div>
    </div>
  );
}
