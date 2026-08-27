'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, setToken, setUser } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState<Array<{ email: string; password: string; role: string }>>([]);

  useEffect(() => {
    api.demoAccounts().then(setDemoAccounts).catch(() => {});
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { access_token } = await api.login(email, password);
      setToken(access_token);
      const user = await api.getMe();
      setUser(user);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (accEmail: string, accPassword: string) => {
    setEmail(accEmail);
    setPassword(accPassword);
    setLoading(true);
    try {
      const { access_token } = await api.login(accEmail, accPassword);
      setToken(access_token);
      const user = await api.getMe();
      setUser(user);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const accounts = demoAccounts.length > 0 ? demoAccounts : [
    { email: 'researcher@landpulse.gov.in', password: 'demo123', role: 'researcher' },
    { email: 'official@landpulse.gov.in', password: 'demo123', role: 'govt_official' },
    { email: 'admin@landpulse.gov.in', password: 'demo123', role: 'institution_admin' },
    { email: 'public@landpulse.gov.in', password: 'demo123', role: 'public' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-gov-blue p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">LAND-Pulse</h1>
          <p className="text-primary-100 mt-2">National Land Governance Research Platform</p>
          <p className="text-xs text-primary-200 mt-1">SIH26019 · Ministry of Rural Development</p>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Sign In</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {error && <p className="text-red-600 text-sm">{error}</p>}
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-xs text-gray-500 mb-3">Demo accounts for judges:</p>
            <div className="space-y-2">
              {accounts.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => quickLogin(acc.email, acc.password)}
                  className="w-full text-left px-3 py-2 text-sm bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <span className="font-medium capitalize">{acc.role.replace('_', ' ')}</span>
                  <span className="text-gray-400 ml-2 text-xs">{acc.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
