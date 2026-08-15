import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { readJSON, writeJSON, removeItem } from '../utils/storage';
import { createEmptyCV, normalizeCV } from '../utils/cv';
import { adaptCVToOffer, analyzeCVContent, generateCoverLetter } from '../utils/ai';

const CVContext = createContext(null);

export const useCV = () => {
  const context = useContext(CVContext);
  if (!context) {
    throw new Error("useCV doit être utilisé à l'intérieur d'un CVProvider");
  }
  return context;
};

const cvsKey = (userId) => `cvs:${userId}`;
const draftKey = (userId) => `draft:${userId}`;

const newId = () => `cv-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

/**
 * État des CV.
 *
 * Corrections majeures par rapport à la version précédente :
 *  - les CV étaient conservés en mémoire uniquement : un simple F5 (ou le
 *    rechargement provoqué par le paiement) effaçait tout le travail de
 *    l'utilisateur, y compris les CV déjà payés ;
 *  - `saveCV` ajoutait systématiquement une NOUVELLE entrée à l'historique :
 *    modifier un CV le dupliquait au lieu de le mettre à jour ;
 *  - `adaptCVToJob` faisait `${currentCV.summary}` sans vérifier que `currentCV`
 *    existait → TypeError silencieuse, bouton « Générer » sans effet ;
 *  - les données n'étaient pas cloisonnées par compte.
 */
export const CVProvider = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [cvs, setCvs] = useState([]);
  const [currentCVId, setCurrentCVId] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [draft, setDraftState] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  // Évite d'écrire un tableau vide par-dessus les données du compte pendant la
  // première passe de rendu (avant hydratation).
  const hydratedFor = useRef(null);

  useEffect(() => {
    if (!userId) {
      setCvs([]);
      setCurrentCVId(null);
      setDraftState(null);
      setAnalysisResult(null);
      hydratedFor.current = null;
      setHydrated(false);
      return;
    }

    const stored = readJSON(cvsKey(userId), []);
    const list = Array.isArray(stored) ? stored : [];
    setCvs(list);
    setDraftState(readJSON(draftKey(userId), null));
    setCurrentCVId(list[0]?.id ?? null);
    hydratedFor.current = userId;
    setHydrated(true);
  }, [userId]);

  useEffect(() => {
    if (!userId || hydratedFor.current !== userId) return;
    writeJSON(cvsKey(userId), cvs);
  }, [cvs, userId]);

  const getCV = useCallback((id) => cvs.find((cv) => cv.id === id) ?? null, [cvs]);

  const currentCV = useMemo(
    () => cvs.find((cv) => cv.id === currentCVId) ?? null,
    [cvs, currentCVId]
  );

  const createCV = useCallback(
    (data, meta = {}) => {
      const cv = {
        ...normalizeCV(data),
        id: newId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isPaid: false,
        ...meta,
      };
      setCvs((current) => [cv, ...current]);
      setCurrentCVId(cv.id);
      return cv;
    },
    []
  );

  const updateCV = useCallback((id, patch) => {
    setCvs((current) =>
      current.map((cv) => {
        if (cv.id !== id) return cv;
        // On conserve l'identité, la date de création et le statut de paiement :
        // une modification ne doit ni dupliquer le CV ni rendre un CV payé gratuit.
        return {
          ...cv,
          ...normalizeCV({ ...cv, ...(typeof patch === 'function' ? patch(cv) : patch) }),
          id: cv.id,
          createdAt: cv.createdAt,
          isPaid: cv.isPaid,
          updatedAt: new Date().toISOString(),
        };
      })
    );
    setCurrentCVId(id);
  }, []);

  const deleteCV = useCallback((id) => {
    // Les deux `set` sont indépendants : appeler un setState depuis l'updater
    // d'un autre est un effet de bord interdit pendant la phase de rendu.
    setCvs((current) => current.filter((cv) => cv.id !== id));
    setCurrentCVId((selected) => (selected === id ? null : selected));
  }, []);

  const duplicateCV = useCallback(
    (id) => {
      const source = cvs.find((cv) => cv.id === id);
      if (!source) return null;
      const copy = {
        ...source,
        id: newId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isPaid: false,
        personalInfo: { ...source.personalInfo },
        label: `${source.label || 'CV'} (copie)`,
      };
      setCvs((current) => [copy, ...current]);
      setCurrentCVId(copy.id);
      return copy;
    },
    [cvs]
  );

  /** Marque un CV comme payé — ce que le tunnel de paiement ne faisait jamais. */
  const markAsPaid = useCallback((id, payment = {}) => {
    setCvs((current) =>
      current.map((cv) =>
        cv.id === id
          ? { ...cv, isPaid: true, paidAt: new Date().toISOString(), payment, updatedAt: new Date().toISOString() }
          : cv
      )
    );
  }, []);

  const selectCV = useCallback((id) => setCurrentCVId(id), []);

  /** Analyse d'un CV (structuré si disponible, sinon fichier importé). */
  const runAnalysis = useCallback(({ cv = null, file = null } = {}) => {
    const result = analyzeCVContent({
      cv,
      fileSignature: file ? `${file.name}:${file.size}` : null,
      fileName: file?.name ?? null,
    });
    setAnalysisResult(result);
    return result;
  }, []);

  const clearAnalysis = useCallback(() => setAnalysisResult(null), []);

  /**
   * Adaptation à une offre : produit un NOUVEAU CV (l'original reste intact) et
   * y attache, à la demande, la lettre de motivation.
   */
  const adaptToOffer = useCallback(
    ({ baseCV, jobDescription, company = '', withCoverLetter = false, sourceFileName = null }) => {
      if (!baseCV) {
        throw new Error('Aucun CV source fourni pour l’adaptation.');
      }

      const adapted = adaptCVToOffer(baseCV, jobDescription);
      const coverLetter = withCoverLetter
        ? generateCoverLetter({ cv: adapted, jobDescription, company })
        : null;

      return createCV(adapted, {
        adaptation: adapted.adaptation,
        coverLetter,
        sourceFileName,
        label: adapted.adaptation?.jobTitle ? `CV — ${adapted.adaptation.jobTitle}` : 'CV adapté',
      });
    },
    [createCV]
  );

  /** (Re)génère une lettre de motivation pour un CV existant. */
  const attachCoverLetter = useCallback(
    (id, { jobDescription, company = '' }) => {
      const cv = cvs.find((item) => item.id === id);
      if (!cv) return null;
      const coverLetter = generateCoverLetter({ cv, jobDescription, company });
      updateCV(id, { coverLetter });
      return coverLetter;
    },
    [cvs, updateCV]
  );

  /** Brouillon de l'assistant de création — protège contre la perte de saisie. */
  const saveDraft = useCallback(
    (data) => {
      setDraftState(data);
      if (userId) writeJSON(draftKey(userId), data);
    },
    [userId]
  );

  const clearDraft = useCallback(() => {
    setDraftState(null);
    if (userId) removeItem(draftKey(userId));
  }, [userId]);

  const value = useMemo(
    () => ({
      cvs,
      currentCV,
      currentCVId,
      analysisResult,
      draft,
      hydrated,
      emptyCV: createEmptyCV,
      getCV,
      createCV,
      updateCV,
      deleteCV,
      duplicateCV,
      markAsPaid,
      selectCV,
      runAnalysis,
      clearAnalysis,
      adaptToOffer,
      attachCoverLetter,
      saveDraft,
      clearDraft,
    }),
    [
      cvs,
      currentCV,
      currentCVId,
      analysisResult,
      draft,
      hydrated,
      getCV,
      createCV,
      updateCV,
      deleteCV,
      duplicateCV,
      markAsPaid,
      selectCV,
      runAnalysis,
      clearAnalysis,
      adaptToOffer,
      attachCoverLetter,
      saveDraft,
      clearDraft,
    ]
  );

  return <CVContext.Provider value={value}>{children}</CVContext.Provider>;
};
