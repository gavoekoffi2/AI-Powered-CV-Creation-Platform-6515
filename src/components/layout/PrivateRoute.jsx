import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../ui/LoadingSpinner';

/**
 * Route protégée.
 * Nouveauté : la destination demandée est transmise à la page de connexion
 * (`state.from`). Avant, un utilisateur qui cliquait sur « Adapter CV » sans
 * être connecté atterrissait sur le tableau de bord après identification, et
 * devait retrouver seul ce qu'il voulait faire.
 */
const PrivateRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen={false} message="Vérification de votre session..." />;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/auth" replace state={{ from: location }} />;
};

export default PrivateRoute;
