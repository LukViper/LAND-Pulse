'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users, MessageSquare, Plus } from 'lucide-react';
import { api, Workspace, WorkspaceDetail, getToken } from '@/lib/api';

export default function WorkspacesPage() {
  const router = useRouter();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [selected, setSelected] = useState<WorkspaceDetail | null>(null);
  const [comment, setComment] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newWs, setNewWs] = useState({ name: '', description: '' });

  useEffect(() => {
    if (!getToken()) { router.push('/login'); return; }
    api.getWorkspaces().then(setWorkspaces).catch(console.error);
  }, [router]);

  const openWorkspace = async (id: number) => {
    const ws = await api.getWorkspace(id);
    setSelected(ws);
  };

  const handleComment = async () => {
    if (!selected || !comment.trim()) return;
    await api.addComment(selected.id, comment);
    setComment('');
    openWorkspace(selected.id);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createWorkspace(newWs.name, newWs.description);
    setShowCreate(false);
    setNewWs({ name: '', description: '' });
    api.getWorkspaces().then(setWorkspaces);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold">Collaborative Workspaces</h1>
          <p className="text-gray-500">Research collaboration for policymakers and institutions</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> New Workspace
        </button>
      </div>

      {showCreate && (
        <div className="card mb-6">
          <form onSubmit={handleCreate} className="space-y-4">
            <input className="input" placeholder="Workspace name" value={newWs.name} onChange={(e) => setNewWs({ ...newWs, name: e.target.value })} required />
            <textarea className="input" placeholder="Description" value={newWs.description} onChange={(e) => setNewWs({ ...newWs, description: e.target.value })} />
            <div className="flex gap-2">
              <button type="submit" className="btn-primary">Create</button>
              <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-3">
          {workspaces.map((ws) => (
            <button
              key={ws.id}
              onClick={() => openWorkspace(ws.id)}
              className={`card w-full text-left hover:shadow-md transition ${selected?.id === ws.id ? 'ring-2 ring-primary-500' : ''}`}
            >
              <h3 className="font-semibold">{ws.name}</h3>
              <p className="text-sm text-gray-500 mt-1">{ws.description}</p>
              <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                <Users size={14} /> {ws.member_count} members
              </div>
            </button>
          ))}
        </div>

        {selected && (
          <div className="lg:col-span-2 card">
            <h2 className="text-xl font-bold">{selected.name}</h2>
            <p className="text-gray-500 mt-1">{selected.description}</p>

            <div className="mt-4">
              <p className="text-sm font-medium text-gray-500 mb-2">Members</p>
              <div className="flex flex-wrap gap-2">
                {selected.members.map((m) => (
                  <span key={m.id} className="badge bg-primary-100 text-primary-800">{m.name} ({m.role})</span>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <p className="text-sm font-medium text-gray-500 mb-3 flex items-center gap-2">
                <MessageSquare size={16} /> Discussion
              </p>
              <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
                {selected.comments.map((c) => (
                  <div key={c.id} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm font-medium">{c.author}</p>
                    <p className="text-sm text-gray-700 mt-1">{c.content}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(c.created_at).toLocaleString()}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input className="input flex-1" placeholder="Add a comment..." value={comment} onChange={(e) => setComment(e.target.value)} />
                <button onClick={handleComment} className="btn-primary">Post</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
