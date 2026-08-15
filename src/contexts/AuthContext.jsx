import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import * as api from '../api';
import { readString, writeString, removeItem } from '../utils/storage';

const AuthContext = createContext(null);

const TOKEN_KEY = 'token';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  // `initializing` = restauration de session au démarrage. Distinct de l'état de
  // soumission d'un formulaire : avant, `login()` remettait `loading` à true, ce
  // qui démontait les routes protégées et faisait clignoter l'écran entier.
  const [initializing, setInitializing] = useState(true);

  const restoreSession = useCallback(async () => {
    const storedToken = readString(TOKEN_KEY);

    if (!storedToken) {
      setInitializing(false);
      return;
    }

    try {
      const response = await api.getProfile(storedToken);
      if (response.success) {
        setToken(storedToken);
        setUser(response.data.user);
      } else {
        // Jeton orphelin : on nettoie au lieu de laisser l'utilisateur dans un
        // état « authentifié sans profil » où toutes les pages plantaient.
        removeItem(TOKEN_KEY);
      }
    } catch (error) {
      console.error('[auth] Restauration de session impossible', error);
      removeItem(TOKEN_KEY);
    } finally {
      setInitializing(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const applySession = useCallback((nextUser, nextToken) => {
    setUser(nextUser);
    setToken(nextToken);
    writeString(TOKEN_KEY, nextToken);
  }, []);

  const login = useCallback(
    async (email, password) => {
      try {
        const response = await api.login(email, password);
        if (response.success) {
          applySession(response.data.user, response.data.token);
          return { success: true };
        }
        return response;
      } catch (error) {
        console.error('[auth] Échec de la connexion', error);
        return { success: false, error: 'Connexion impossible. Veuillez réessayer.' };
      }
    },
    [applySession]
  );

  const register = useCallback(
    async (userData) => {
      try {
        const response = await api.register(userData);
        if (response.success) {
          applySession(response.data.user, response.data.token);
          return { success: true };
        }
        return response;
      } catch (error) {
        console.error("[auth] Échec de l'inscription", error);
        return { success: false, error: 'Inscription impossible. Veuillez réessayer.' };
      }
    },
    [applySession]
  );

  const updateProfile = useCallback(
    async (updates) => {
      if (!token) return { success: false, error: 'Session expirée.' };
      try {
        const response = await api.updateProfile(token, updates);
        if (response.success) {
          setUser(response.data.user);
          return { success: true };
        }
        return response;
      } catch (error) {
        console.error('[auth] Mise à jour du profil impossible', error);
        return { success: false, error: 'Mise à jour impossible. Veuillez réessayer.' };
      }
    },
    [token]
  );

  const changePassword = useCallback(
    async (payload) => {
      if (!token) return { success: false, error: 'Session expirée.' };
      try {
        return await api.changePassword(token, payload);
      } catch (error) {
        console.error('[auth] Changement de mot de passe impossible', error);
        return { success: false, error: 'Opération impossible. Veuillez réessayer.' };
      }
    },
    [token]
  );

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    removeItem(TOKEN_KEY);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      login,
      register,
      logout,
      updateProfile,
      changePassword,
      loading: initializing,
      // Auparavant : `!!token`. Un jeton présent mais un profil non chargé
      // laissait passer l'utilisateur sur les pages protégées, qui plantaient
      // ensuite sur `user.name`. L'authentification exige les deux.
      isAuthenticated: Boolean(user && token),
      isAdmin: Boolean(user?.isAdmin),
    }),
    [user, token, login, register, logout, updateProfile, changePassword, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
