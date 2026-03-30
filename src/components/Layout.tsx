import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Rocket, LogOut, User, LayoutDashboard, BarChart3, Users, MessageSquare, Zap } from 'lucide-react';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';

export function Navbar() {
  const navigate = useNavigate();
  const user = auth.currentUser;

  const handleSignOut = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-50 flex items-center justify-between px-6">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
          <Rocket size={24} />
        </div>
        <span className="text-xl font-bold text-gray-900 tracking-tight">SMS</span>
      </Link>

      <div className="flex items-center gap-4">
        {user ? (
          <>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-full border border-gray-100">
              <User size={16} className="text-gray-500" />
              <span className="text-sm font-medium text-gray-700">{user.email}</span>
            </div>
            <button
              onClick={handleSignOut}
              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut size={20} />
            </button>
          </>
        ) : (
          <Link
            to="/auth"
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            Get Started
          </Link>
        )}
      </div>
    </nav>
  );
}

export function Sidebar() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: User, label: 'Startup Profile', path: '/profile' },
    { icon: BarChart3, label: 'Progress Updates', path: '/progress' },
    { icon: Zap, label: 'AI Analysis', path: '/analysis' },
    { icon: Users, label: 'Matches', path: '/matches' },
    { icon: MessageSquare, label: 'Requests', path: '/requests' },
  ];

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-gray-200 p-4 hidden md:block">
      <div className="space-y-1">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all group"
          >
            <item.icon size={20} className="group-hover:scale-110 transition-transform" />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </div>
    </aside>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const user = auth.currentUser;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      {user && <Sidebar />}
      <main className={user ? "pt-16 md:pl-64" : "pt-16"}>
        <div className="p-6 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
