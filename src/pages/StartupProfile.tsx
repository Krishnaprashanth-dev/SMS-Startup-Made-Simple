import React, { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { doc, setDoc, getDoc, collection, query, where, getDocs, limit } from 'firebase/firestore';
import { Rocket, Save, Globe, Target, Briefcase, Info, Layout } from 'lucide-react';
import { motion } from 'motion/react';

export function StartupProfile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [profile, setProfile] = useState({
    name: '',
    description: '',
    industry: '',
    stage: 'idea',
    targetMarket: '',
    businessModel: '',
    goals: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const q = query(collection(db, 'startups'), where('userId', '==', user.uid), limit(1));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        setProfile(snapshot.docs[0].data() as any);
      }
      setLoading(false);
    };

    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    try {
      const user = auth.currentUser;
      if (!user) return;

      const q = query(collection(db, 'startups'), where('userId', '==', user.uid), limit(1));
      const snapshot = await getDocs(q);
      
      const startupData = {
        ...profile,
        userId: user.uid,
        updatedAt: new Date().toISOString(),
        createdAt: snapshot.empty ? new Date().toISOString() : (snapshot.docs[0].data() as any).createdAt
      };

      if (snapshot.empty) {
        const newDocRef = doc(collection(db, 'startups'));
        await setDoc(newDocRef, startupData);
      } else {
        await setDoc(snapshot.docs[0].ref, startupData);
      }

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold text-gray-900">Startup Profile</h1>
        <p className="text-gray-500">Define your vision and help SMS understand your business.</p>
      </header>

      <form onSubmit={handleSave} className="space-y-8">
        <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-8">
          {/* Basic Info */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Rocket size={16} className="text-indigo-600" />
                Startup Name
              </label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="e.g. Acme AI"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Globe size={16} className="text-indigo-600" />
                Industry
              </label>
              <select
                required
                value={profile.industry}
                onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              >
                <option value="">Select Industry</option>
                <option value="AI">Artificial Intelligence</option>
                <option value="FinTech">FinTech</option>
                <option value="EdTech">EdTech</option>
                <option value="HealthTech">HealthTech</option>
                <option value="E-commerce">E-commerce</option>
                <option value="SaaS">SaaS</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Detailed Info */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <Info size={16} className="text-indigo-600" />
              Description
            </label>
            <textarea
              required
              rows={4}
              value={profile.description}
              onChange={(e) => setProfile({ ...profile, description: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
              placeholder="What problem are you solving and how?"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Layout size={16} className="text-indigo-600" />
                Current Stage
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['idea', 'MVP', 'growth'].map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => setProfile({ ...profile, stage })}
                    className={`py-3 rounded-xl text-sm font-bold capitalize transition-all ${
                      profile.stage === stage 
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                        : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    {stage}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Target size={16} className="text-indigo-600" />
                Target Market
              </label>
              <input
                type="text"
                value={profile.targetMarket}
                onChange={(e) => setProfile({ ...profile, targetMarket: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="e.g. Small businesses in EU"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Briefcase size={16} className="text-indigo-600" />
                Business Model
              </label>
              <input
                type="text"
                value={profile.businessModel}
                onChange={(e) => setProfile({ ...profile, businessModel: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="e.g. Subscription SaaS"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Target size={16} className="text-indigo-600" />
                Primary Goals
              </label>
              <input
                type="text"
                value={profile.goals}
                onChange={(e) => setProfile({ ...profile, goals: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="e.g. Reach 100 paid users"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-4">
          {success && (
            <motion.span
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-emerald-600 font-bold"
            >
              Profile updated successfully!
            </motion.span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-100 flex items-center gap-2"
          >
            <Save size={20} />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
