import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import './App.css';

// Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import LoadingSpinner from './components/ui/LoadingSpinner';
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
import PreviewCV from './pages/PreviewCV';
import Profile from './pages/Profile';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Terms from './pages/Terms';

// Context
import { AuthProvider } from './contexts/AuthContext';
import { CVProvider } from './contexts/CVContext';

// Error Boundary
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-red-600 text-2xl">!</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Une erreur est survenue</h2>
            <p className="text-gray-600 mb-6">Nous sommes désolés, quelque chose s'est mal passé. Veuillez rafraîchir la page.</p>
            <button
              onClick={() => { this.setState({ hasError: false }); window.location.reload(); }}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Rafraîchir la page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <CVProvider>
          <Router>
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
              <AnimatePresence>
                {isLoading && <LoadingSpinner />}
              </AnimatePresence>

              <Navbar />

              <main className="min-h-screen">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/privacy" element={<PrivacyPolicy />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/analyze-cv" element={<AnalyzeCV />} />

                  {/* Protected Routes */}
                  <Route element={<PrivateRoute />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/create-cv" element={<CreateCV />} />
                    <Route path="/update-cv" element={<UpdateCV />} />
                    <Route path="/adapt-cv" element={<AdaptCV />} />
                    <Route path="/preview-cv" element={<PreviewCV />} />
                    <Route path="/payment" element={<Payment />} />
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
    </ErrorBoundary>
  );
}

export default App;
