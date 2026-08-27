'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lightbulb, ExternalLink } from 'lucide-react';
import { api, InnovationItem, getToken } from '@/lib/api';

const TYPE_COLORS: Record<string, string> = {
  hackathon: 'bg-purple-100 text-purple-800',
  grant: 'bg-green-100 text-green-800',
  pilot: 'bg-blue-100 text-blue-800',
  competition: 'bg-orange-100 text-orange-800',
};

export default function InnovationPage() {
  const router = useRouter();
  const [items, setItems] = useState<InnovationItem[]>([]);

  useEffect(() => {
    if (!getToken()) { router.push('/login'); return; }
    api.getInnovationItems().then(setItems).catch(console.error);
  }, [router]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Lightbulb className="text-primary-600" /> Innovation Portal
        </h1>
        <p className="text-gray-500 mt-1">Hackathons, research grants, pilot projects, and knowledge competitions</p>
      </div>

      <div className="grid gap-4">
        {items.map((item) => (
          <div key={item.id} className="card hover:shadow-md transition">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`badge capitalize ${TYPE_COLORS[item.item_type] || 'bg-gray-100 text-gray-800'}`}>
                    {item.item_type}
                  </span>
                  <span className={`badge ${item.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                    {item.status}
                  </span>
                </div>
                <h3 className="font-semibold text-lg">{item.title}</h3>
                <p className="text-gray-500 text-sm mt-1">{item.description}</p>
                {item.deadline && <p className="text-xs text-gray-400 mt-2">Deadline: {item.deadline}</p>}
              </div>
              {item.link && (
                <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:text-primary-800">
                  <ExternalLink size={20} />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
