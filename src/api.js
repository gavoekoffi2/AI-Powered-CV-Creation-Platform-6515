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

  if (users.some(u => u.email === formData.email)) {
    return {
      success: false,
      error: 'An account with this email already exists.',
    };
  }

  const newUser = {
    id: String(users.length + 1),
    ...formData,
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
 * Mock API to get user profile from a token.
 * @param {string} token - The authentication token.
 * @returns {Promise<{success: boolean, data?: {user: object}, error?: string}>}
 */
export const getProfile = async (token) => {
    await delay(300);

    if (!token || !token.startsWith('mock-jwt-for-')) {
        return { success: false, error: 'Invalid token.' };
    }

    const userId = token.replace('mock-jwt-for-', '');
    const user = users.find(u => u.id === userId);

    if (!user) {
        return { success: false, error: 'User not found.' };
    }

    const { password: _, ...userWithoutPassword } = user;

    return { success: true, data: { user: userWithoutPassword } };
};