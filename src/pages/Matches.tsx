import React, { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, where, getDocs, limit, onSnapshot, addDoc } from 'firebase/firestore';
import { getMatchScore } from '../services/geminiService';
import { Users, Sparkles, MessageSquare, ChevronRight, Globe, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function Matches() {
  const [startup, setStartup] = useState<any>(null);
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [matching, setMatching] = useState(false);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(collection(db, 'startups'), where('userId', '==', user.uid), limit(1));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setStartup({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() });
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleFindMatches = async () => {
    if (!startup) return;
    setMatching(true);

    try {
      // 1. Get other startups
      const q = query(collection(db, 'startups'), where('userId', '!=', auth.currentUser?.uid), limit(10));
      const snapshot = await getDocs(q);
      const others = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      // 2. Use AI to score matches
      const matchResults = [];
      for (const other of others) {
        const result = await getMatchScore(startup, other);
        matchResults.push({
          startup: other,
          ...result
        });
      }

      setMatches(matchResults.sort((a, b) => b.match_score - a.match_score));
    } catch (err) {
      console.error(err);
    } finally {
      setMatching(false);
    }
  };

  const sendRequest = async (targetStartupId: string) => {
    if (!startup) return;
    try {
      await addDoc(collection(db, 'collaboration_requests'), {
        senderStartupId: startup.id,
        receiverStartupId: targetStartupId,
        message: `Hi! Our startup ${startup.name} would love to collaborate with you.`,
        status: 'pending',
        createdAt: new Date().toISOString()
      });
      alert('Collaboration request sent!');
    } catch (err) {
      console.error(err);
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
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-gray-900">Startup Matches</h1>
          <p className="text-gray-500">Find founders in similar industries or stages to collaborate.</p>
        </div>
        <button
          onClick={handleFindMatches}
          disabled={matching}
          className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-100 flex items-center gap-2"
        >
          <Sparkles size={20} />
          {matching ? 'Finding Synergies...' : 'Find Matches'}
        </button>
      </header>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {matches.map((match, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden flex flex-col"
          >
            <div className="p-8 flex-1 space-y-6">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                  <Users size={24} />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-indigo-600">{match.match_score}%</div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Match Score</div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold text-gray-900">{match.startup.name}</h3>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-gray-50 text-gray-500 text-[10px] font-bold uppercase rounded-md flex items-center gap-1">
                    <Globe size={10} /> {match.startup.industry}
                  </span>
                  <span className="px-2 py-1 bg-gray-50 text-gray-500 text-[10px] font-bold uppercase rounded-md flex items-center gap-1">
                    <TrendingUp size={10} /> {match.startup.stage}
                  </span>
                </div>
                <p className="text-sm text-gray-500 line-clamp-3 leading-relaxed">
                  {match.startup.description}
                </p>
              </div>

              <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-50">
                <p className="text-xs text-indigo-700 font-medium leading-relaxed">
                  <span className="font-bold">Why match:</span> {match.reason}
                </p>
              </div>
            </div>

            <div className="p-4 bg-gray-50/50 border-t border-gray-50">
              <button
                onClick={() => sendRequest(match.startup.id)}
                className="w-full py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold text-sm hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all flex items-center justify-center gap-2"
              >
                <MessageSquare size={16} />
                Request Collaboration
              </button>
            </div>
          </motion.div>
        ))}

        {matches.length === 0 && !matching && (
          <div className="col-span-full py-20 text-center space-y-4">
            <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-2xl flex items-center justify-center mx-auto">
              <Users size={32} />
            </div>
            <p className="text-gray-400 font-medium">Click "Find Matches" to discover potential partners.</p>
          </div>
        )}
      </div>
    </div>
  );
}
