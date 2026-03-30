import React, { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, query, where, getDocs, limit, onSnapshot } from 'firebase/firestore';
import { analyzeStartupIdea } from '../services/geminiService';
import { Zap, Target, AlertTriangle, CheckCircle2, Lightbulb, Send, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function AIAnalysis() {
  const [startup, setStartup] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);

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

  const handleAnalyze = async () => {
    if (!startup) return;
    setAnalyzing(true);
    setAnalysis(null);

    try {
      const result = await analyzeStartupIdea(startup);
      setAnalysis(result);

      // Save to history
      await addDoc(collection(db, 'ai_feedback'), {
        startupId: startup.id,
        feedbackType: 'idea_analysis',
        content: JSON.stringify(result),
        score: result.idea_score,
        createdAt: new Date().toISOString()
      });
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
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
    <div className="max-w-5xl mx-auto space-y-8">
      <header className="flex justify-between items-end">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-gray-900">AI Idea Analyzer</h1>
          <p className="text-gray-500">Get an objective, data-driven analysis of your startup vision.</p>
        </div>
        <button
          onClick={handleAnalyze}
          disabled={analyzing}
          className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-100 flex items-center gap-2"
        >
          <Sparkles size={20} />
          {analyzing ? 'Analyzing Vision...' : 'Analyze Idea'}
        </button>
      </header>

      <AnimatePresence mode="wait">
        {analysis ? (
          <motion.div
            key="analysis"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            {/* Score Cards */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">Idea Score</h3>
                  <div className="text-5xl font-black text-indigo-600">{analysis.idea_score}<span className="text-2xl text-gray-300">/100</span></div>
                </div>
                <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center">
                  <Zap size={40} />
                </div>
              </div>
              <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">Risk Score</h3>
                  <div className="text-5xl font-black text-red-600">{analysis.risk_score}<span className="text-2xl text-gray-300">/100</span></div>
                </div>
                <div className="w-20 h-20 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center">
                  <AlertTriangle size={40} />
                </div>
              </div>
            </div>

            {/* Detailed Analysis */}
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
                <div className="flex items-center gap-3 text-emerald-600">
                  <CheckCircle2 size={24} />
                  <h3 className="text-xl font-bold">Strengths</h3>
                </div>
                <ul className="space-y-4">
                  {analysis.strengths.map((s: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-gray-600">
                      <div className="mt-1.5 w-1.5 h-1.5 bg-emerald-400 rounded-full flex-shrink-0" />
                      <span className="text-sm leading-relaxed">{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
                <div className="flex items-center gap-3 text-red-600">
                  <AlertTriangle size={24} />
                  <h3 className="text-xl font-bold">Weaknesses</h3>
                </div>
                <ul className="space-y-4">
                  {analysis.weaknesses.map((w: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-gray-600">
                      <div className="mt-1.5 w-1.5 h-1.5 bg-red-400 rounded-full flex-shrink-0" />
                      <span className="text-sm leading-relaxed">{w}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
                <div className="flex items-center gap-3 text-amber-600">
                  <Lightbulb size={24} />
                  <h3 className="text-xl font-bold">Suggestions</h3>
                </div>
                <ul className="space-y-4">
                  {analysis.suggestions.map((s: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-gray-600">
                      <div className="mt-1.5 w-1.5 h-1.5 bg-amber-400 rounded-full flex-shrink-0" />
                      <span className="text-sm leading-relaxed">{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="bg-white p-12 rounded-[40px] border border-gray-100 shadow-sm text-center space-y-6">
            <div className="w-24 h-24 bg-indigo-50 text-indigo-600 rounded-[32px] flex items-center justify-center mx-auto">
              <Sparkles size={48} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">Ready to Analyze Your Vision?</h2>
              <p className="text-gray-500 max-w-md mx-auto">
                Our AI will evaluate your startup idea based on your profile description, 
                target market, and business model.
              </p>
            </div>
            <button
              onClick={handleAnalyze}
              disabled={analyzing}
              className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-100"
            >
              {analyzing ? 'Analyzing...' : 'Start Analysis'}
            </button>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
