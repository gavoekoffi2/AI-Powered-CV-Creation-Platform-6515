import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * État de composant conservé le temps de l'onglet.
 *
 * Utilisé par les parcours multi-étapes : l'utilisateur qui quitte la page
 * « Adapter » pour compléter son CV — ou qui rafraîchit par réflexe — retrouve
 * l'offre qu'il avait collée au lieu de devoir tout ressaisir.
 */
export const useSessionState = (key, initialValue) => {
  const storageKey = `cvai:session:${key}`;

  const [value, setValue] = useState(() => {
    try {
      const raw = window.sessionStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const keyRef = useRef(storageKey);
  keyRef.current = storageKey;

  useEffect(() => {
    try {
      window.sessionStorage.setItem(keyRef.current, JSON.stringify(value));
    } catch {
      // Quota ou navigation privée : l'état reste simplement en mémoire.
    }
  }, [value]);

  const clear = useCallback(() => {
    try {
      window.sessionStorage.removeItem(keyRef.current);
    } catch {
      // sans effet
    }
    // `initialValue` est volontairement hors dépendances : c'est une valeur
    // littérale fournie au montage.
    setValue(initialValue);
  }, []);

  return [value, setValue, clear];
};

export default useSessionState;
