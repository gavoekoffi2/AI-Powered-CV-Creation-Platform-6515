// src/api.js
//
// ⚠️ BACKEND SIMULÉ — À REMPLACER AVANT MISE EN PRODUCTION ⚠️
//
// Il n'existe aucun serveur : tout se passe dans le navigateur. Ce module imite
// le contrat d'une vraie API ({ success, data, error }) pour que le passage à un
// backend réel ne touche que ce fichier.
//
// Deux problèmes de l'implémentation précédente sont corrigés ici :
//
//  1. Les comptes vivaient dans un tableau en mémoire. Un utilisateur qui
//     s'inscrivait puis rafraîchissait la page perdait son compte, et son jeton
//     stocké devenait invalide → déconnexion silencieuse. Les comptes sont
//     désormais persistés.
//  2. Les mots de passe étaient conservés en clair. Ils sont maintenant hachés
//     (SHA-256 + sel). Cela reste INSUFFISANT pour de la production — un hachage
//     côté client ne protège rien face à quelqu'un qui a accès au navigateur.
//     La seule solution correcte est une authentification serveur (Supabase est
//     déjà dans les dépendances du projet) avec bcrypt/argon2 et des jetons signés.

import { readJSON, writeJSON } from './utils/storage';
import { MIN_PASSWORD_LENGTH } from './config/constants';
import { isValidEmail } from './utils/cv';

const USERS_KEY = 'users';
const TOKEN_PREFIX = 'mock-jwt-for-';
const SALT = 'cvai-demo-salt';

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

const hashPassword = async (password) => {
  const value = `${SALT}:${password}`;
  if (globalThis.crypto?.subtle) {
    const bytes = new TextEncoder().encode(value);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Contexte non sécurisé (http://) : repli non cryptographique, jamais en production.
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return `weak-${Math.abs(hash)}`;
};

const DEMO_ACCOUNTS = [
  { id: '1', email: 'admin@cvai.com', password: 'adminpassword', name: 'Admin CVAI', phone: '+22890000001', isAdmin: true },
  { id: '2', email: 'test@cvai.com', password: 'testpassword', name: 'Utilisateur Test', phone: '+22890000002', isAdmin: false },
];

let seeding = null;

/** Crée les comptes de démonstration au premier lancement. */
const ensureSeeded = async () => {
  const existing = readJSON(USERS_KEY);
  if (Array.isArray(existing) && existing.length > 0) return existing;

  if (!seeding) {
    seeding = (async () => {
      const seeded = await Promise.all(
        DEMO_ACCOUNTS.map(async ({ password, ...account }) => ({
          ...account,
          passwordHash: await hashPassword(password),
          createdAt: new Date().toISOString(),
        }))
      );
      writeJSON(USERS_KEY, seeded);
      return seeded;
    })();
  }
  return seeding;
};

const loadUsers = async () => {
  await ensureSeeded();
  return readJSON(USERS_KEY, []);
};

const saveUsers = (users) => writeJSON(USERS_KEY, users);

const publicUser = (user) => {
  if (!user) return null;
  const { passwordHash: _hash, ...rest } = user;
  return rest;
};

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

/**
 * Connexion.
 * @returns {Promise<{success: boolean, data?: {user: object, token: string}, error?: string}>}
 */
export const login = async (email, password) => {
  await delay();

  const users = await loadUsers();
  const user = users.find((candidate) => candidate.email === normalizeEmail(email));
  const hash = await hashPassword(password ?? '');

  // Message volontairement identique dans les deux cas : ne pas révéler
  // quelles adresses email existent (énumération de comptes).
  if (!user || user.passwordHash !== hash) {
    return { success: false, error: 'Email ou mot de passe incorrect.' };
  }

  return {
    success: true,
    data: { user: publicUser(user), token: `${TOKEN_PREFIX}${user.id}` },
  };
};

/** Inscription. */
export const register = async (formData) => {
  await delay();

  const email = normalizeEmail(formData?.email);
  const name = String(formData?.name || '').trim();
  const password = formData?.password ?? '';

  if (!name) return { success: false, error: 'Le nom complet est requis.' };
  if (!isValidEmail(email)) return { success: false, error: "L'adresse email est invalide." };
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { success: false, error: `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.` };
  }

  const users = await loadUsers();
  if (users.some((user) => user.email === email)) {
    return { success: false, error: 'Un compte existe déjà avec cette adresse email.' };
  }

  const newUser = {
    // Date.now() évite les collisions d'identifiants que produisait
    // `String(users.length + 1)` après une suppression de compte.
    id: `u${Date.now()}`,
    email,
    name,
    phone: String(formData?.phone || '').trim(),
    isAdmin: false,
    createdAt: new Date().toISOString(),
    passwordHash: await hashPassword(password),
  };

  saveUsers([...users, newUser]);

  return {
    success: true,
    data: { user: publicUser(newUser), token: `${TOKEN_PREFIX}${newUser.id}` },
  };
};

const userIdFromToken = (token) =>
  typeof token === 'string' && token.startsWith(TOKEN_PREFIX) ? token.slice(TOKEN_PREFIX.length) : null;

/** Récupère le profil associé à un jeton. */
export const getProfile = async (token) => {
  await delay(200);

  const userId = userIdFromToken(token);
  if (!userId) return { success: false, error: 'Session invalide.' };

  const users = await loadUsers();
  const user = users.find((candidate) => candidate.id === userId);
  if (!user) return { success: false, error: 'Session expirée. Veuillez vous reconnecter.' };

  return { success: true, data: { user: publicUser(user) } };
};

/**
 * Mise à jour du profil.
 * Auparavant, la page Profil se contentait d'un `console.log` : les
 * modifications étaient perdues dès le changement de page.
 */
export const updateProfile = async (token, updates) => {
  await delay();

  const userId = userIdFromToken(token);
  if (!userId) return { success: false, error: 'Session invalide.' };

  const users = await loadUsers();
  const index = users.findIndex((candidate) => candidate.id === userId);
  if (index === -1) return { success: false, error: 'Utilisateur introuvable.' };

  const name = String(updates?.name || '').trim();
  const email = normalizeEmail(updates?.email);

  if (!name) return { success: false, error: 'Le nom complet est requis.' };
  if (!isValidEmail(email)) return { success: false, error: "L'adresse email est invalide." };
  if (users.some((user) => user.email === email && user.id !== userId)) {
    return { success: false, error: 'Cette adresse email est déjà utilisée par un autre compte.' };
  }

  const updated = {
    ...users[index],
    name,
    email,
    phone: String(updates?.phone || '').trim(),
    updatedAt: new Date().toISOString(),
  };

  const nextUsers = [...users];
  nextUsers[index] = updated;
  saveUsers(nextUsers);

  return { success: true, data: { user: publicUser(updated) } };
};

/** Changement de mot de passe. */
export const changePassword = async (token, { currentPassword, newPassword }) => {
  await delay();

  const userId = userIdFromToken(token);
  if (!userId) return { success: false, error: 'Session invalide.' };

  const users = await loadUsers();
  const index = users.findIndex((candidate) => candidate.id === userId);
  if (index === -1) return { success: false, error: 'Utilisateur introuvable.' };

  if (users[index].passwordHash !== (await hashPassword(currentPassword ?? ''))) {
    return { success: false, error: 'Mot de passe actuel incorrect.' };
  }
  if ((newPassword ?? '').length < MIN_PASSWORD_LENGTH) {
    return { success: false, error: `Le nouveau mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.` };
  }

  const nextUsers = [...users];
  nextUsers[index] = { ...users[index], passwordHash: await hashPassword(newPassword) };
  saveUsers(nextUsers);

  return { success: true };
};

/** Liste des comptes — réservée aux administrateurs. */
export const listUsers = async (token) => {
  await delay(200);

  const profile = await getProfile(token);
  if (!profile.success) return profile;
  if (!profile.data.user.isAdmin) {
    return { success: false, error: 'Accès refusé.' };
  }

  const users = await loadUsers();
  return { success: true, data: { users: users.map(publicUser) } };
};
