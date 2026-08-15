import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../ui/LoadingSpinner';

/**
 * Route réservée aux administrateurs.
 *
 * ⚠️ Faille corrigée : `/admin` n'était protégée que par `PrivateRoute`.
 * N'IMPORTE QUEL compte connecté pouvait donc ouvrir le tableau de bord
 * administrateur (chiffre d'affaires, liste des paiements, paramètres de la
 * plateforme) en tapant l'URL — le lien était simplement masqué dans le menu,
 * ce qui n'est pas un contrôle d'accès.
 *
 * Rappel : côté navigateur, ce garde-fou ne protège que l'affichage. Le vrai
 * contrôle doit être fait par l'API sur chaque requête.
 */
const AdminRoute = () => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen={false} message="Vérification des droits..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  return isAdmin ? <Outlet /> : <Navigate to="/dashboard" replace />;
};

export default AdminRoute;
