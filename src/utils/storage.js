// Accès localStorage tolérant aux pannes.
// En navigation privée (Safari), ou quand le quota est dépassé, localStorage
// lève une exception : sans try/catch, toute l'application plante au démarrage.

const PREFIX = 'cvai:';

export const storageKey = (key) => `${PREFIX}${key}`;

export const readJSON = (key, fallback = null) => {
  try {
    const raw = window.localStorage.getItem(storageKey(key));
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    console.warn(`[storage] Lecture impossible pour "${key}"`, error);
    return fallback;
  }
};

export const writeJSON = (key, value) => {
  try {
    window.localStorage.setItem(storageKey(key), JSON.stringify(value));
    return true;
  } catch (error) {
    // QuotaExceededError : typiquement une photo de profil trop lourde.
    console.warn(`[storage] Écriture impossible pour "${key}"`, error);
    return false;
  }
};

export const removeItem = (key) => {
  try {
    window.localStorage.removeItem(storageKey(key));
  } catch (error) {
    console.warn(`[storage] Suppression impossible pour "${key}"`, error);
  }
};

export const readString = (key, fallback = null) => {
  try {
    return window.localStorage.getItem(storageKey(key)) ?? fallback;
  } catch (error) {
    console.warn(`[storage] Lecture impossible pour "${key}"`, error);
    return fallback;
  }
};

export const writeString = (key, value) => {
  try {
    window.localStorage.setItem(storageKey(key), value);
    return true;
  } catch (error) {
    console.warn(`[storage] Écriture impossible pour "${key}"`, error);
    return false;
  }
};
