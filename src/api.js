// src/api.js

/**
 * Mocks a network delay.
 * @param {number} ms - The delay in milliseconds.
 * @returns {Promise<void>}
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Mock user database.
 * In a real application, this would be a database.
 */
const users = [
  {
    id: '1',
    email: 'admin@cvai.com',
    password: 'adminpassword', // In a real app, this would be a hashed password
    name: 'Admin User',
    phone: '123456789',
    isAdmin: true,
  },
  {
    id: '2',
    email: 'test@cvai.com',
    password: 'testpassword',
    name: 'Test User',
    phone: '987654321',
    isAdmin: false,
  }
];

/**
 * Mock API for user login.
 * @param {string} email - The user's email.
 * @param {string} password - The user's password.
 * @returns {Promise<{success: boolean, data?: {user: object, token: string}, error?: string}>}
 */
export const login = async (email, password) => {
  await delay(500); // Simulate network latency

  const user = users.find(u => u.email === email);

  if (!user || user.password !== password) {
    return {
      success: false,
      error: 'Invalid email or password.',
    };
  }

  // In a real backend, you would generate a JWT here.
  const token = `mock-jwt-for-${user.id}`;

  const { password: _, ...userWithoutPassword } = user;

  return {
    success: true,
    data: {
      user: userWithoutPassword,
      token,
    },
  };
};

/**
 * Mock API for user registration.
 * @param {object} formData - The user registration data.
 * @param {string} formData.name - The user's name.
 * @param {string} formData.email - The user's email.
 * @param {string} formData.password - The user's password.
 * @param {string} formData.phone - The user's phone number.
 * @returns {Promise<{success: boolean, data?: {user: object, token: string}, error?: string}>}
 */
export const register = async (formData) => {
  await delay(500);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email || '')) {
    return {
      success: false,
      error: 'Adresse email invalide.',
    };
  }

  if (users.some(u => u.email === formData.email)) {
    return {
      success: false,
      error: 'An account with this email already exists.',
    };
  }

  const nextId = users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0) + 1;

  const newUser = {
    ...formData,
    id: String(nextId),
    isAdmin: false,
  };

  users.push(newUser);

  const token = `mock-jwt-for-${newUser.id}`;

  const { password: _, ...userWithoutPassword } = newUser;

  return {
    success: true,
    data: {
      user: userWithoutPassword,
      token,
    },
  };
};

/**
 * Resolves the user matching a token, or null when the token is invalid.
 * @param {string} token - The authentication token.
 * @returns {object|null}
 */
const userFromToken = (token) => {
    if (!token || !token.startsWith('mock-jwt-for-')) {
        return null;
    }

    const userId = token.replace('mock-jwt-for-', '');
    return users.find(u => u.id === userId) || null;
};

/**
 * Mock API to get user profile from a token.
 * @param {string} token - The authentication token.
 * @returns {Promise<{success: boolean, data?: {user: object}, error?: string}>}
 */
export const getProfile = async (token) => {
    await delay(300);

    if (!token || !token.startsWith('mock-jwt-for-')) {
        return { success: false, error: 'Invalid token.' };
    }

    const user = userFromToken(token);

    if (!user) {
        return { success: false, error: 'User not found.' };
    }

    const { password: _, ...userWithoutPassword } = user;

    return { success: true, data: { user: userWithoutPassword } };
};

/**
 * Mock API to update the profile of the authenticated user.
 * @param {string} token - The authentication token.
 * @param {object} updates - The fields to update (name, email, phone).
 * @returns {Promise<{success: boolean, data?: {user: object}, error?: string}>}
 */
export const updateProfile = async (token, updates) => {
    await delay(400);

    const user = userFromToken(token);

    if (!user) {
        return { success: false, error: 'Session expirée. Veuillez vous reconnecter.' };
    }

    const name = (updates.name || '').trim();
    const email = (updates.email || '').trim();

    if (!name) {
        return { success: false, error: 'Le nom complet est requis.' };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { success: false, error: 'Adresse email invalide.' };
    }

    if (users.some(u => u.id !== user.id && u.email === email)) {
        return { success: false, error: 'Cette adresse email est déjà utilisée.' };
    }

    user.name = name;
    user.email = email;
    user.phone = (updates.phone || '').trim();

    const { password: _, ...userWithoutPassword } = user;

    return { success: true, data: { user: userWithoutPassword } };
};