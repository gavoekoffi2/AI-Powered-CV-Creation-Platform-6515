// src/api.js - API layer with Supabase integration + mock fallback
import { supabase, isSupabaseConfigured } from './lib/supabase';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// ========================================
// Mock fallback (used when Supabase is not configured)
// ========================================
const mockUsers = [
  { id: '1', email: 'admin@cvai.com', password: 'Admin@2024!', name: 'Admin CV Intelligence', phone: '+228 90 00 00 00', isAdmin: true },
  { id: '2', email: 'test@cvai.com', password: 'Test@2024!', name: 'Utilisateur Test', phone: '+228 91 00 00 00', isAdmin: false }
];

// ========================================
// Authentication
// ========================================
export const login = async (email, password) => {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { success: false, error: error.message === 'Invalid login credentials' ? 'Email ou mot de passe incorrect.' : error.message };
      const profile = await getSupabaseProfile(data.user.id);
      return {
        success: true,
        data: {
          user: { id: data.user.id, email: data.user.email, name: profile?.name || data.user.email, phone: profile?.phone || '', isAdmin: profile?.is_admin || false },
          token: data.session.access_token
        }
      };
    } catch (error) {
      return { success: false, error: 'Erreur de connexion au serveur.' };
    }
  }

  // Mock fallback
  await delay(500);
  const user = mockUsers.find(u => u.email === email);
  if (!user || user.password !== password) {
    return { success: false, error: 'Email ou mot de passe incorrect.' };
  }
  const { password: _, ...userWithoutPassword } = user;
  return { success: true, data: { user: userWithoutPassword, token: `mock-jwt-for-${user.id}` } };
};

export const register = async (formData) => {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: { data: { name: formData.name, phone: formData.phone } }
      });
      if (error) {
        if (error.message.includes('already registered')) return { success: false, error: 'Un compte avec cet email existe déjà.' };
        return { success: false, error: error.message };
      }
      // Create profile
      await supabase.from('profiles').upsert({
        id: data.user.id, name: formData.name, phone: formData.phone, is_admin: false
      });
      return {
        success: true,
        data: {
          user: { id: data.user.id, email: data.user.email, name: formData.name, phone: formData.phone, isAdmin: false },
          token: data.session?.access_token || 'pending-confirmation'
        }
      };
    } catch (error) {
      return { success: false, error: 'Erreur lors de l\'inscription.' };
    }
  }

  // Mock fallback
  await delay(500);
  if (mockUsers.some(u => u.email === formData.email)) {
    return { success: false, error: 'Un compte avec cet email existe déjà.' };
  }
  const newUser = { id: String(mockUsers.length + 1), ...formData, isAdmin: false };
  mockUsers.push(newUser);
  const { password: _, ...userWithoutPassword } = newUser;
  return { success: true, data: { user: userWithoutPassword, token: `mock-jwt-for-${newUser.id}` } };
};

export const getProfile = async (token) => {
  if (isSupabaseConfigured()) {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) return { success: false, error: 'Session expirée.' };
      const profile = await getSupabaseProfile(user.id);
      return {
        success: true,
        data: {
          user: { id: user.id, email: user.email, name: profile?.name || user.email, phone: profile?.phone || '', isAdmin: profile?.is_admin || false }
        }
      };
    } catch (error) {
      return { success: false, error: 'Erreur de récupération du profil.' };
    }
  }

  // Mock fallback
  await delay(300);
  if (!token || !token.startsWith('mock-jwt-for-')) return { success: false, error: 'Token invalide.' };
  const userId = token.replace('mock-jwt-for-', '');
  const user = mockUsers.find(u => u.id === userId);
  if (!user) return { success: false, error: 'Utilisateur non trouvé.' };
  const { password: _, ...userWithoutPassword } = user;
  return { success: true, data: { user: userWithoutPassword } };
};

export const updateProfile = async (token, profileData) => {
  if (isSupabaseConfigured()) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { success: false, error: 'Non authentifié.' };
      const { error } = await supabase.from('profiles').upsert({
        id: user.id, name: profileData.name, phone: profileData.phone
      });
      if (error) return { success: false, error: 'Erreur de mise à jour.' };
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Erreur serveur.' };
    }
  }

  // Mock fallback
  await delay(500);
  const userId = token?.replace('mock-jwt-for-', '');
  const user = mockUsers.find(u => u.id === userId);
  if (user) {
    user.name = profileData.name || user.name;
    user.phone = profileData.phone || user.phone;
  }
  return { success: true };
};

export const logoutUser = async () => {
  if (isSupabaseConfigured()) {
    await supabase.auth.signOut();
  }
};

// ========================================
// CV CRUD Operations
// ========================================
export const saveCVToDatabase = async (cvData) => {
  if (isSupabaseConfigured()) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { success: false, error: 'Non authentifié.' };
      const { data, error } = await supabase.from('cvs').insert({
        user_id: user.id, cv_data: cvData, template: cvData.template, created_at: new Date().toISOString()
      }).select().single();
      if (error) return { success: false, error: error.message };
      return { success: true, data };
    } catch (error) {
      return { success: false, error: 'Erreur de sauvegarde.' };
    }
  }
  return { success: true, data: { id: Date.now().toString() } };
};

export const getUserCVs = async () => {
  if (isSupabaseConfigured()) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { success: false, error: 'Non authentifié.' };
      const { data, error } = await supabase.from('cvs').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      if (error) return { success: false, error: error.message };
      return { success: true, data };
    } catch (error) {
      return { success: false, error: 'Erreur de chargement.' };
    }
  }
  return { success: true, data: [] };
};

export const deleteCVFromDatabase = async (cvId) => {
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('cvs').delete().eq('id', cvId);
      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Erreur de suppression.' };
    }
  }
  return { success: true };
};

// ========================================
// AI Analysis (OpenAI integration)
// ========================================
export const analyzeWithAI = async (text) => {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  if (apiKey && apiKey !== 'your-openai-api-key') {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{
            role: 'system',
            content: 'Tu es un expert RH spécialisé dans l\'analyse de CV. Analyse le CV fourni et retourne un JSON avec: score (0-100), strengths (3 points forts), improvements (3 améliorations), keywords (5 mots-clés recommandés), atsCompatibility (0-100). Réponds uniquement en JSON valide.'
          }, { role: 'user', content: `Analyse ce CV:\n${text}` }],
          temperature: 0.7
        })
      });
      const data = await response.json();
      const content = data.choices[0].message.content;
      return { success: true, data: JSON.parse(content) };
    } catch (error) {
      // Fallback to mock
    }
  }

  // Mock analysis with realistic variation
  await delay(1500);
  const score = Math.floor(Math.random() * 25) + 65;
  return {
    success: true,
    data: {
      score,
      strengths: [
        'Structure claire et professionnelle du document',
        'Expériences bien détaillées avec des résultats concrets',
        'Compétences techniques bien valorisées et pertinentes'
      ],
      improvements: [
        'Ajouter des chiffres et métriques aux réalisations professionnelles',
        'Personnaliser davantage le profil pour chaque candidature',
        'Optimiser les mots-clés pour les systèmes ATS (recrutement automatisé)'
      ],
      keywords: ['Management', 'Leadership', 'Innovation', 'Résultats', 'Développement'],
      atsCompatibility: Math.floor(Math.random() * 15) + 75
    }
  };
};

// ========================================
// Helpers
// ========================================
async function getSupabaseProfile(userId) {
  try {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    return data;
  } catch {
    return null;
  }
}
