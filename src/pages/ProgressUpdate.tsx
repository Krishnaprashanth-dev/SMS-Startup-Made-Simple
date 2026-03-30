import React, { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, query, where, getDocs, limit, orderBy, onSnapshot } from 'firebase/firestore';
import { getWeeklyFeedback } from '../services/geminiService';
import { Calendar, CheckCircle2, AlertCircle, TrendingUp, Users, Send, Zap, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function ProgressUpdatePage() {
  const [startup, setStartup] = useState<any>(null);
  const [updates, setUpdates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    week: new Date().toISOString().split('T')[0],
    goals: '',
    completedTasks: '',
    blockers: '',
    revenue: 0,
    usersCount: 0
  });

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(collection(db, 'startups'), where('userId', '==', user.uid), limit(1));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const startupData = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
        setStartup(startupData);
        
        const updatesQ = query(
          collection(db, 'progress_updates'), 
          where('startupId', '==', snapshot.docs[0].id),
          orderBy('week', 'desc')
        );
        
        onSnapshot(updatesQ, (updatesSnapshot) => {
          setUpdates(updatesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startup) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      // 1. Save update to Firestore
      const updateData = {
        ...formData,
        startupId: startup.id,
        createdAt: new Date().toISOString()
      };
      await addDoc(collection(db, 'progress_updates'), updateData);

      // 2. Get AI Feedback
      const aiFeedback = await getWeeklyFeedback(formData, startup);
      setFeedback(aiFeedback);

      // 3. Save AI Feedback to Firestore
      await addDoc(collection(db, 'ai_feedback'), {
        startupId: startup.id,
        feedbackType: 'weekly_feedback',
        content: JSON.stringify(aiFeedback),
        score: 0, // Score not applicable for weekly feedback in schema but required
        createdAt: new Date().toISOString()
      });

      // Reset form
      setFormData({
        week: new Date().toISOString().split('T')[0],
        goals: '',
        completedTasks: '',
        blockers: '',
        revenue: 0,
        usersCount: 0
      });
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!startup) {
    return <div className="text-center py-20">Please create a startup profile first.</div>;
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-8">
        <header className="space-y-1">
          <h1 className="text-3xl font-bold text-gray-900">Weekly Progress</h1>
          <p className="text-gray-500">Log your achievements and get AI-powered mentorship.</p>
        </header>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Calendar size={16} className="text-indigo-600" />
                Week Starting
              </label>
              <input
                type="date"
                required
                value={formData.week}
                onChange={(e) => setFormData({ ...formData, week: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <TrendingUp size={16} className="text-indigo-600" />
                Revenue ($)
              </label>
              <input
                type="number"
                value={formData.revenue}
                onChange={(e) => setFormData({ ...formData, revenue: Number(e.target.value) })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-indigo-600" />
              Goals for the Week
            </label>
            <textarea
              required
              rows={2}
              value={formData.goals}
              onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
              placeholder="What do you plan to achieve?"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600" />
              Completed Tasks
            </label>
            <textarea
              required
              rows={2}
              value={formData.completedTasks}
              onChange={(e) => setFormData({ ...formData, completedTasks: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
              placeholder="What did you actually get done?"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <AlertCircle size={16} className="text-red-600" />
              Blockers / Problems
            </label>
            <textarea
              rows={2}
              value={formData.blockers}
              onChange={(e) => setFormData({ ...formData, blockers: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
              placeholder="Any hurdles in your way?"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <Users size={16} className="text-indigo-600" />
              Total Users
            </label>
            <input
              type="number"
              value={formData.usersCount}
              onChange={(e) => setFormData({ ...formData, usersCount: Number(e.target.value) })}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-100 flex items-center justify-center gap-2"
          >
            <Send size={20} />
            {submitting ? 'Analyzing Progress...' : 'Submit Update'}
          </button>
        </form>
      </div>

      <div className="space-y-8">
        <AnimatePresence mode="wait">
          {feedback ? (
            <motion.div
              key="feedback"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-indigo-600 text-white p-8 rounded-[32px] shadow-xl shadow-indigo-200 space-y-6"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Zap size={20} />
                </div>
                <h3 className="text-xl font-bold">AI Mentor Feedback</h3>
              </div>

              <div className="space-y-4">
                <div className="bg-white/10 p-4 rounded-2xl border border-white/10">
                  <p className="text-indigo-50 leading-relaxed italic">"{feedback.performance_feedback}"</p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-bold text-indigo-200 uppercase text-xs tracking-wider">Growth Suggestions</h4>
                  <ul className="space-y-2">
                    {feedback.growth_suggestions.map((s: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <div className="mt-1.5 w-1.5 h-1.5 bg-indigo-300 rounded-full flex-shrink-0" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h4 className="font-bold text-indigo-200 uppercase text-xs tracking-wider">Next 3 Actions</h4>
                  <div className="space-y-2">
                    {feedback.next_actions.map((a: string, i: number) => (
                      <div key={i} className="bg-white/5 p-3 rounded-xl border border-white/5 flex items-center gap-3">
                        <div className="w-6 h-6 bg-indigo-400 rounded-full flex items-center justify-center text-xs font-bold">
                          {i + 1}
                        </div>
                        <span className="text-sm font-medium">{a}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm h-full flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-2xl flex items-center justify-center">
                <Zap size={32} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-gray-900">AI Mentor is Ready</h3>
                <p className="text-gray-500 text-sm max-w-[200px]">
                  Submit your weekly progress to receive personalized feedback and action steps.
                </p>
              </div>
            </div>
          )}
        </AnimatePresence>

        {/* History */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-gray-900">History</h3>
          <div className="space-y-3">
            {updates.map((u, i) => (
              <div key={i} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between hover:border-indigo-200 transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-50 text-gray-500 rounded-xl flex items-center justify-center font-bold text-xs">
                    {u.week.split('-')[2]}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">{u.week}</div>
                    <div className="text-xs text-gray-500 line-clamp-1">{u.goals}</div>
                  </div>
                </div>
                <ChevronRight size={18} className="text-gray-300 group-hover:text-indigo-600 transition-colors" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
