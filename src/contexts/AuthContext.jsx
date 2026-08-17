import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../api';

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
        const storedToken = localStorage.getItem('token');
        if (storedToken) {
            setToken(storedToken);
            try {
                const response = await api.getProfile(storedToken);
                if (response.success) {
                    setUser(response.data.user);
                } else {
                    localStorage.removeItem('token');
                    setToken(null)
                }
            } catch (error) {
                localStorage.removeItem('token');
                setToken(null)
            }
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    const login = async (email, password) => {
        setLoading(true);
        try {
            const response = await api.login(email, password);
            if (response.success) {
                setUser(response.data.user);
                setToken(response.data.token);
                localStorage.setItem('token', response.data.token);
                return {
                    success: true
                };
            }
            return response;
        } catch (error) {
            return {
                success: false,
                error: error.message || 'An unexpected error occurred.'
            };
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
                localStorage.setItem('token', response.data.token);
                return {
                    success: true
                };
            }
            return response;
        } catch (error) {
            return {
                success: false,
                error: error.message || 'An unexpected error occurred.'
            };
        } finally {
            setLoading(false);
        }
    };

    const updateProfile = async (updates) => {
        if (!token) {
            return { success: false, error: 'Session expirée. Veuillez vous reconnecter.' };
        }
        try {
            const response = await api.updateProfile(token, updates);
            if (response.success) {
                setUser(response.data.user);
                return { success: true };
            }
            return response;
        } catch (error) {
            return {
                success: false,
                error: error.message || 'An unexpected error occurred.'
            };
        }
    };

    const logout = () => {
        api.revokeSession(token || localStorage.getItem('token'));
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
    };

    const value = {
        user,
        token,
        login,
        register,
        logout,
        updateProfile,
        loading,
        // Only treat the session as authenticated once the profile behind the
        // token has actually been resolved, so protected pages never render
        // with a null user.
        isAuthenticated: !!token && !!user,
        isAdmin: !!user?.isAdmin,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};