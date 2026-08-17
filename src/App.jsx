import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import PrivateRoute from './components/layout/PrivateRoute';

// Pages
import Home from './pages/Home';
import CreateCV from './pages/CreateCV';
import AnalyzeCV from './pages/AnalyzeCV';
import UpdateCV from './pages/UpdateCV';
import AdaptCV from './pages/AdaptCV';
import Dashboard from './pages/Dashboard';
import Auth from './pages/Auth';
import Payment from './pages/Payment';
import AdminDashboard from './pages/AdminDashboard';
import PreviewCV from './pages/PreviewCV'; // Import new page
import Profile from './pages/Profile';
import LegalNotice from './pages/LegalNotice';

// Context
import { AuthProvider } from './contexts/AuthContext';
import { CVProvider } from './contexts/CVContext';

function App() {
  return (
    <AuthProvider>
      <CVProvider>
        <Router>
          <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
            <Navbar />
            
            <main className="min-h-screen">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/auth" element={<Auth />} />
                {/* Free analysis: advertised as available without an account */}
                <Route path="/analyze-cv" element={<AnalyzeCV />} />
                <Route path="/privacy" element={<LegalNotice title="Politique de confidentialité" />} />
                <Route path="/terms" element={<LegalNotice title="Conditions d'utilisation" />} />

                {/* Protected Routes */}
                <Route element={<PrivateRoute />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/create-cv" element={<CreateCV />} />
                  <Route path="/update-cv" element={<UpdateCV />} />
                  <Route path="/adapt-cv" element={<AdaptCV />} />
                  <Route path="/preview-cv" element={<PreviewCV />} />
                  <Route path="/payment" element={<Payment />} />
                </Route>

                {/* Admin-only routes */}
                <Route element={<PrivateRoute adminOnly />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            
            <Footer />
          </div>
        </Router>
      </CVProvider>
    </AuthProvider>
  );
}

export default App;