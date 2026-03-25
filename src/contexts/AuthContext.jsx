import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../api';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(null);

    const fetchUser = useCallback(async () => {
        try {
            if (isSupabaseConfigured()) {
                const { data: { session } } = await supabase.auth.getSession();
                if (session) {
                    setToken(session.access_token);
                    const response = await api.getProfile(session.access_token);
                    if (response.success) {
                        setUser(response.data.user);
                    }
                }
            } else {
                const storedToken = localStorage.getItem('token');
                if (storedToken) {
                    setToken(storedToken);
                    const response = await api.getProfile(storedToken);
                    if (response.success) {
                        setUser(response.data.user);
                    } else {
                        localStorage.removeItem('token');
                        setToken(null);
                    }
                }
            }
        } catch (error) {
            localStorage.removeItem('token');
            setToken(null);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchUser();

        // Listen for Supabase auth changes
        if (isSupabaseConfigured()) {
            const { data: { subscription } } = supabase.auth.onAuthStateChange(
                async (event, session) => {
                    if (event === 'SIGNED_OUT') {
                        setUser(null);
                        setToken(null);
                    }
                }
            );
            return () => subscription.unsubscribe();
        }
    }, [fetchUser]);

    const login = async (email, password) => {
        setLoading(true);
        try {
            const response = await api.login(email, password);
            if (response.success) {
                setUser(response.data.user);
                setToken(response.data.token);
                if (!isSupabaseConfigured()) {
                    localStorage.setItem('token', response.data.token);
                }
                return { success: true };
            }
            return response;
        } catch (error) {
            return { success: false, error: error.message || 'Une erreur inattendue est survenue.' };
        } finally {
            setLoading(false);
        }
    };

    const register = async (userData) => {
        setLoading(true);
        try {
            const response = await api.register(userData);
            if (response.success) {
                setUser(response.data.user);
                setToken(response.data.token);
                if (!isSupabaseConfigured()) {
                    localStorage.setItem('token', response.data.token);
                }
                return { success: true };
            }
            return response;
        } catch (error) {
            return { success: false, error: error.message || 'Une erreur inattendue est survenue.' };
        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        await api.logoutUser();
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
    };

    const updateUser = (updatedData) => {
        setUser(prev => ({ ...prev, ...updatedData }));
    };

    const value = {
        user,
        token,
        login,
        register,
        logout,
        loading,
        updateUser,
        isAuthenticated: !!user,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
