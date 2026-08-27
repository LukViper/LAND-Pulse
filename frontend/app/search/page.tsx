'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Sparkles, BookOpen } from 'lucide-react';
import { api, SearchResult, getToken } from '@/lib/api';

export default function SearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState<Array<{ document_id: number; title: string; similarity: number }>>([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'search' | 'ask'>('search');

  useEffect(() => {
    if (!getToken()) router.push('/login');
  }, [router]);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      if (mode === 'search') {
        const res = await api.search(query);
        setResults(res.results);
        setAnswer('');
        setSources([]);
      } else {
        const res = await api.ask(query);
        setAnswer(res.answer);
        setSources(res.sources);
        setResults([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    'climate vulnerability land policy Maharashtra',
    'DILRMP digitization progress and outcomes',
    'blockchain applications in land records',
    'urban rural land transition patterns',
    'land dispute resolution mechanisms',
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Sparkles className="text-primary-600" /> AI-Powered Search
        </h1>
        <p className="text-gray-500 mt-1">Semantic search and RAG Q&A across the land governance repository</p>
      </div>

      <div className="card mb-6">
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setMode('search')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${mode === 'search' ? 'bg-primary-700 text-white' : 'bg-gray-100'}`}
          >
            Semantic Search
          </button>
          <button
            onClick={() => setMode('ask')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${mode === 'ask' ? 'bg-primary-700 text-white' : 'bg-gray-100'}`}
          >
            Ask LAND-Pulse (RAG)
          </button>
        </div>

        <div className="flex gap-2">
          <input
            className="input flex-1"
            placeholder={mode === 'search' ? 'Search research, policies, datasets...' : 'Ask a question about land governance...'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch} className="btn-primary flex items-center gap-2" disabled={loading}>
            <Search size={18} /> {loading ? 'Searching...' : 'Search'}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button key={s} onClick={() => { setQuery(s); }} className="text-xs px-3 py-1 bg-gray-100 rounded-full hover:bg-gray-200">
              {s}
            </button>
          ))}
        </div>
      </div>

      {answer && (
        <div className="card mb-6">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Sparkles size={18} className="text-primary-600" /> Answer
          </h3>
          <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{answer}</p>
          {sources.length > 0 && (
            <div className="mt-4 pt-4 border-t">
              <p className="text-sm font-medium text-gray-500 mb-2">Sources:</p>
              {sources.map((s) => (
                <div key={s.document_id} className="flex items-center gap-2 text-sm py-1">
                  <BookOpen size={14} className="text-primary-600" />
                  <span>{s.title}</span>
                  <span className="text-gray-400">({(s.similarity * 100).toFixed(0)}% match)</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">{results.length} results found</p>
          {results.map((r) => (
            <div key={r.document_id} className="card">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold">{r.title}</h3>
                  <span className="badge bg-primary-100 text-primary-800 capitalize mt-1">{r.category}</span>
                </div>
                <span className="text-sm text-primary-600 font-medium">{(r.similarity * 100).toFixed(0)}% match</span>
              </div>
              <p className="text-gray-600 text-sm mt-3">{r.snippet}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
