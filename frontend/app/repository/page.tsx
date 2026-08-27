'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, FileText, Search } from 'lucide-react';
import { api, Document, getToken, getUser, User } from '@/lib/api';

const CATEGORIES = ['research', 'policy', 'dataset', 'legal', 'case_study'];

export default function RepositoryPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadForm, setUploadForm] = useState({ title: '', description: '', category: 'research', tags: '' });
  const [file, setFile] = useState<File | null>(null);

  const loadDocs = () => {
    api.getDocuments({ category: category || undefined, search: search || undefined })
      .then((r) => setDocuments(r.documents))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!getToken()) { router.push('/login'); return; }
    setUser(getUser());
    loadDocs();
  }, [router, category]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', uploadForm.title);
    fd.append('description', uploadForm.description);
    fd.append('category', uploadForm.category);
    fd.append('tags', uploadForm.tags);
    try {
      await api.uploadDocument(fd);
      setShowUpload(false);
      setUploadForm({ title: '', description: '', category: 'research', tags: '' });
      setFile(null);
      loadDocs();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Upload failed');
    }
  };

  const canUpload = user && ['researcher', 'govt_official', 'institution_admin'].includes(user.role);

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">Knowledge Repository</h1>
          <p className="text-gray-500">Research, policy papers, datasets, and case studies</p>
        </div>
        {canUpload && (
          <button onClick={() => setShowUpload(!showUpload)} className="btn-primary flex items-center gap-2">
            <Upload size={18} /> Upload Document
          </button>
        )}
      </div>

      {showUpload && (
        <div className="card mb-6">
          <h3 className="font-semibold mb-4">Upload New Document</h3>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input className="input" placeholder="Title" value={uploadForm.title} onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })} required />
              <select className="input" value={uploadForm.category} onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
              </select>
            </div>
            <textarea className="input" placeholder="Description" rows={2} value={uploadForm.description} onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })} />
            <input className="input" placeholder="Tags (comma-separated)" value={uploadForm.tags} onChange={(e) => setUploadForm({ ...uploadForm, tags: e.target.value })} />
            <input type="file" accept=".pdf,.doc,.docx,.csv" onChange={(e) => setFile(e.target.files?.[0] || null)} required />
            <div className="flex gap-2">
              <button type="submit" className="btn-primary">Upload & Index</button>
              <button type="button" onClick={() => setShowUpload(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input
            className="input pl-10"
            placeholder="Search documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadDocs()}
          />
        </div>
        <select className="input w-48" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
        </select>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading documents...</p>
      ) : (
        <div className="grid gap-4">
          {documents.map((doc) => (
            <div key={doc.id} className="card hover:shadow-md transition">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary-50 rounded-lg">
                  <FileText className="text-primary-700" size={24} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{doc.title}</h3>
                  <p className="text-gray-500 text-sm mt-1">{doc.description}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="badge bg-primary-100 text-primary-800 capitalize">{doc.category.replace('_', ' ')}</span>
                    {doc.tags?.split(',').map((t) => (
                      <span key={t} className="badge bg-gray-100 text-gray-600">{t.trim()}</span>
                    ))}
                  </div>
                  {doc.blockchain_tx && (
                    <p className="text-xs text-gray-400 mt-2 font-mono">
                      Blockchain: {doc.blockchain_tx.slice(0, 20)}...
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
