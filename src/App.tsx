import React, { useState, useEffect } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Navigate 
} from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './lib/firebase';
import { Layout } from './components/Layout';
import { ErrorBoundary } from './components/ErrorBoundary';

// Pages
import { Landing } from './pages/Landing';
import { Auth } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { StartupProfile } from './pages/StartupProfile';
import { ProgressUpdatePage } from './pages/ProgressUpdate';
import { AIAnalysis } from './pages/AIAnalysis';
import { Matches } from './pages/Matches';
import { CollaborationRequests } from './pages/CollaborationRequests';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={user ? <Navigate to="/dashboard" /> : <Auth />} />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/auth" />} />
            <Route path="/profile" element={user ? <StartupProfile /> : <Navigate to="/auth" />} />
            <Route path="/progress" element={user ? <ProgressUpdatePage /> : <Navigate to="/auth" />} />
            <Route path="/analysis" element={user ? <AIAnalysis /> : <Navigate to="/auth" />} />
            <Route path="/matches" element={user ? <Matches /> : <Navigate to="/auth" />} />
            <Route path="/requests" element={user ? <CollaborationRequests /> : <Navigate to="/auth" />} />
          </Routes>
        </Layout>
      </Router>
    </ErrorBoundary>
  );
}
