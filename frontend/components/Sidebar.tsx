'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, BookOpen, Search, Map, Users, FlaskConical,
  Lightbulb, Shield, LogOut, Menu, X, Globe,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { clearToken, getUser, User } from '@/lib/api';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/repository', label: 'Repository', icon: BookOpen },
  { href: '/search', label: 'AI Search', icon: Search },
  { href: '/maps', label: 'GIS Maps', icon: Map },
  { href: '/workspaces', label: 'Workspaces', icon: Users },
  { href: '/policy-sim', label: 'Policy Sim', icon: FlaskConical },
  { href: '/innovation', label: 'Innovation', icon: Lightbulb },
  { href: '/audit', label: 'Audit Trail', icon: Shield },
  { href: '/integrations', label: 'API Integrations', icon: Globe },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    setUser(getUser());
  }, [pathname]);

  if (pathname === '/login') return null;

  const handleLogout = () => {
    clearToken();
    setUser(null);
    router.push('/login');
  };

  return (
    <>
      <button
        type="button"
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-primary-700 text-white rounded-lg"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setMobileOpen(false)} />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-primary-900 flex flex-col transform transition-transform ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-6 border-b border-primary-800">
          <h1 className="text-xl font-bold text-white">LAND-Pulse</h1>
          <p className="text-xs text-primary-100 mt-1">SIH26019 · MoRD</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                pathname === href
                  ? 'bg-primary-600 text-white'
                  : 'text-primary-100 hover:bg-primary-800 hover:text-white'
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>

        {mounted && user && (
          <div className="p-4 border-t border-primary-800">
            <p className="text-sm text-white font-medium truncate">{user.full_name}</p>
            <p className="text-xs text-primary-200 capitalize">{user.role.replace('_', ' ')}</p>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex items-center gap-2 text-xs text-primary-200 hover:text-white"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
