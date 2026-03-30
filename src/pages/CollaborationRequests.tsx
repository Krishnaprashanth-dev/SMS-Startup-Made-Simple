import React, { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, where, getDocs, limit, onSnapshot, doc, updateDoc, getDoc } from 'firebase/firestore';
import { MessageSquare, Check, X, Clock, User, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export function CollaborationRequests() {
  const [startup, setStartup] = useState<any>(null);
  const [incoming, setIncoming] = useState<any[]>([]);
  const [outgoing, setOutgoing] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(collection(db, 'startups'), where('userId', '==', user.uid), limit(1));
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      if (!snapshot.empty) {
        const startupData = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
        setStartup(startupData);

        // Incoming requests
        const inQ = query(collection(db, 'collaboration_requests'), where('receiverStartupId', '==', startupData.id));
        onSnapshot(inQ, async (inSnapshot) => {
          const reqs = [];
          for (const d of inSnapshot.docs) {
            const data = d.data();
            const senderDoc = await getDoc(doc(db, 'startups', data.senderStartupId));
            reqs.push({ id: d.id, ...data, sender: senderDoc.data() });
          }
          setIncoming(reqs);
        });

        // Outgoing requests
        const outQ = query(collection(db, 'collaboration_requests'), where('senderStartupId', '==', startupData.id));
        onSnapshot(outQ, async (outSnapshot) => {
          const reqs = [];
          for (const d of outSnapshot.docs) {
            const data = d.data();
            const receiverDoc = await getDoc(doc(db, 'startups', data.receiverStartupId));
            reqs.push({ id: d.id, ...data, receiver: receiverDoc.data() });
          }
          setOutgoing(reqs);
        });
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleStatus = async (requestId: string, status: 'accepted' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'collaboration_requests', requestId), { status });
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
    <div className="space-y-12">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold text-gray-900">Collaboration Requests</h1>
        <p className="text-gray-500">Manage your connections and partnership opportunities.</p>
      </header>

      <div className="grid lg:grid-cols-2 gap-12">
        {/* Incoming */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
              <Clock size={18} />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Incoming Requests</h2>
          </div>

          <div className="space-y-4">
            {incoming.map((req, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                      <User size={20} />
                    </div>
                    <div>
                      <div className="font-bold text-gray-900">{req.sender?.name}</div>
                      <div className="text-xs text-gray-500">{req.sender?.industry} • {req.sender?.stage}</div>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                    req.status === 'pending' ? 'bg-amber-50 text-amber-600' :
                    req.status === 'accepted' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                  }`}>
                    {req.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-xl italic">"{req.message}"</p>
                
                {req.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleStatus(req.id, 'accepted')}
                      className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                    >
                      <Check size={16} /> Accept
                    </button>
                    <button
                      onClick={() => handleStatus(req.id, 'rejected')}
                      className="flex-1 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg font-bold text-sm hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                    >
                      <X size={16} /> Reject
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
            {incoming.length === 0 && (
              <p className="text-center py-10 text-gray-400 font-medium">No incoming requests yet.</p>
            )}
          </div>
        </div>

        {/* Outgoing */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
              <MessageSquare size={18} />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Sent Requests</h2>
          </div>

          <div className="space-y-4">
            {outgoing.map((req, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="font-bold text-gray-900">To: {req.receiver?.name}</div>
                    <ArrowRight size={14} className="text-gray-300" />
                  </div>
                  <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                    req.status === 'pending' ? 'bg-amber-50 text-amber-600' :
                    req.status === 'accepted' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                  }`}>
                    {req.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500 line-clamp-1">{req.message}</p>
              </motion.div>
            ))}
            {outgoing.length === 0 && (
              <p className="text-center py-10 text-gray-400 font-medium">You haven't sent any requests yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
