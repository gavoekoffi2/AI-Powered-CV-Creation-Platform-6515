import React, { Suspense, lazy } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';

import { AuthProvider } from './contexts/AuthContext';
import { CVProvider } from './contexts/CVContext';
import { ToastProvider } from './contexts/ToastContext';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import LoadingSpinner from './components/ui/LoadingSpinner';
import ErrorBoundary from './components/ui/ErrorBoundary';
import PrivateRoute from './components/layout/PrivateRoute';
import AdminRoute from './components/layout/AdminRoute';
import ScrollToTop from './components/layout/ScrollToTop';

import Home from './pages/Home';
import Auth from './pages/Auth';
import AnalyzeCV from './pages/AnalyzeCV';
import CreateCV from './pages/CreateCV';
import UpdateCV from './pages/UpdateCV';
import AdaptCV from './pages/AdaptCV';
import Dashboard from './pages/Dashboard';
import Payment from './pages/Payment';
import PreviewCV from './pages/PreviewCV';
import Profile from './pages/Profile';
import LegalPage from './pages/LegalPage';
import NotFound from './pages/NotFound';

// Le tableau de bord administrateur embarque ECharts (~1 Mo) : le charger à la
// demande évite d'imposer ce poids à tous les visiteurs de la page d'accueil.
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <CVProvider>
            <Router>
              <ScrollToTop />
              <div className="flex min-h-screen flex-col bg-gradient-to-br from-blue-50 to-indigo-100">
                <Navbar />

                {/* `flex-1` : sans cela, le pied de page remontait au milieu de
                    l'écran sur les pages courtes (404, aperçu vide). */}
                <main className="flex-1">
                  <Suspense fallback={<LoadingSpinner fullScreen={false} />}>
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/auth" element={<Auth />} />
                      {/* L'analyse est annoncée comme gratuite : elle reste ouverte. */}
                      <Route path="/analyze-cv" element={<AnalyzeCV />} />
                      <Route path="/privacy" element={<LegalPage type="privacy" />} />
                      <Route path="/terms" element={<LegalPage type="terms" />} />

                      <Route element={<PrivateRoute />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/create-cv" element={<CreateCV />} />
                        <Route path="/update-cv" element={<UpdateCV />} />
                        <Route path="/adapt-cv" element={<AdaptCV />} />
                        <Route path="/preview-cv" element={<PreviewCV />} />
                        <Route path="/preview-cv/:id" element={<PreviewCV />} />
                        <Route path="/payment" element={<Payment />} />
                      </Route>

                      <Route element={<AdminRoute />}>
                        <Route path="/admin" element={<AdminDashboard />} />
                      </Route>

                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Suspense>
                </main>

                <Footer />
              </div>
            </Router>
          </CVProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
