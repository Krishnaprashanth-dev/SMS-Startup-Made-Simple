import React, { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, where, getDocs, limit, orderBy, onSnapshot } from 'firebase/firestore';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line 
} from 'recharts';
import { TrendingUp, Users, DollarSign, Calendar, Plus, ChevronRight, Zap, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export function Dashboard() {
  const [startup, setStartup] = useState<any>(null);
  const [updates, setUpdates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // Get startup profile
    const q = query(collection(db, 'startups'), where('userId', '==', user.uid), limit(1));
    const unsubscribeStartup = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const startupData = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
        setStartup(startupData);
        
        // Get progress updates
        const updatesQ = query(
          collection(db, 'progress_updates'), 
          where('startupId', '==', snapshot.docs[0].id),
          orderBy('week', 'desc'),
          limit(10)
        );
        
        const unsubscribeUpdates = onSnapshot(updatesQ, (updatesSnapshot) => {
          const updatesData = updatesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setUpdates(updatesData.reverse());
          setLoading(false);
        });

        return () => unsubscribeUpdates();
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribeStartup();
  }, []);

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!startup) {
    return (
      <div className="text-center py-20 space-y-6">
        <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto">
          <Plus size={40} />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-gray-900">Create Your Startup Profile</h2>
          <p className="text-gray-500 max-w-md mx-auto">
            You haven't set up your startup profile yet. Let's get started to unlock AI insights and tracking.
          </p>
        </div>
        <Link
          to="/profile"
          className="inline-block px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
        >
          Create Profile
        </Link>
      </div>
    );
  }

  const latestUpdate = updates[updates.length - 1] || { revenue: 0, usersCount: 0 };

  const stats = [
    { label: 'Weekly Revenue', value: `$${latestUpdate.revenue || 0}`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Total Users', value: latestUpdate.usersCount || 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Growth Stage', value: startup.stage, icon: TrendingUp, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Industry', value: startup.industry, icon: Globe, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500">Welcome back, founder of {startup.name}</p>
        </div>
        <Link
          to="/progress"
          className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all flex items-center gap-2"
        >
          <Plus size={18} />
          Weekly Update
        </Link>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center`}>
                <stat.icon size={24} />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-sm text-gray-500 font-medium">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-gray-900">Revenue Growth</h3>
            <div className="text-sm text-emerald-600 font-bold bg-emerald-50 px-3 py-1 rounded-full">
              +12.5% vs last week
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={updates}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="week" hide />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#4f46e5" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-gray-900">User Acquisition</h3>
            <div className="text-sm text-blue-600 font-bold bg-blue-50 px-3 py-1 rounded-full">
              Steady Growth
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={updates}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="week" hide />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="usersCount" fill="#818cf8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Updates Table */}
      <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-gray-50 flex items-center justify-between">
          <h3 className="text-xl font-bold text-gray-900">Recent Updates</h3>
          <Link to="/progress" className="text-indigo-600 font-bold text-sm hover:underline flex items-center gap-1">
            View All <ChevronRight size={16} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider font-bold">
              <tr>
                <th className="px-8 py-4">Week</th>
                <th className="px-8 py-4">Goals</th>
                <th className="px-8 py-4">Revenue</th>
                <th className="px-8 py-4">Users</th>
                <th className="px-8 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {updates.slice().reverse().map((update, i) => (
                <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-8 py-5 font-bold text-gray-900">{update.week}</td>
                  <td className="px-8 py-5 text-gray-600 truncate max-w-[200px]">{update.goals}</td>
                  <td className="px-8 py-5 text-emerald-600 font-bold">${update.revenue}</td>
                  <td className="px-8 py-5 text-blue-600 font-bold">{update.usersCount}</td>
                  <td className="px-8 py-5 text-right">
                    <button className="p-2 text-gray-400 hover:text-indigo-600 transition-colors">
                      <Zap size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {updates.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-8 py-10 text-center text-gray-400 font-medium">
                    No updates yet. Submit your first weekly progress!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
