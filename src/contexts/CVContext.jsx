import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';

const CVContext = createContext();

const STORAGE_PREFIX = 'cvai:cv-state';

export const useCV = () => {
  const context = useContext(CVContext);
  if (!context) {
    throw new Error('useCV must be used within a CVProvider');
  }
  return context;
};

/**
 * CVs are stored per user id. A single storage key would show the previous
 * user's CVs to whoever signs in next on a shared browser.
 */
const storageKeyFor = (userId) => (userId ? `${STORAGE_PREFIX}:${userId}` : null);

/**
 * Reads the persisted CV state. Returns an empty state when nothing is stored
 * or when the stored payload is unusable (corrupted, quota-cleared, ...).
 */
const readStoredState = (key) => {
  if (!key) return { cvData: null, cvHistory: [] };
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { cvData: null, cvHistory: [] };
    const parsed = JSON.parse(raw);
    return {
      cvData: parsed.cvData ?? null,
      cvHistory: Array.isArray(parsed.cvHistory) ? parsed.cvHistory : []
    };
  } catch {
    return { cvData: null, cvHistory: [] };
  }
};

export const CVProvider = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const storageKey = storageKeyFor(userId);

  const [cvData, setCvData] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [cvHistory, setCvHistory] = useState([]);
  const [storageError, setStorageError] = useState('');

  // Load the signed-in user's CVs, and drop them from memory on sign-out.
  useEffect(() => {
    const stored = readStoredState(storageKey);
    setCvData(stored.cvData);
    setCvHistory(stored.cvHistory);
    setStorageError('');
  }, [storageKey]);

  /**
   * Write-through persistence. Writing from an effect would race with the
   * load above and could overwrite one user's CVs with another's, so every
   * mutation persists the state it just produced.
   */
  const commit = (nextCvData, nextHistory) => {
    setCvData(nextCvData);
    setCvHistory(nextHistory);

    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ cvData: nextCvData, cvHistory: nextHistory }));
      setStorageError('');
    } catch {
      // Most often the 5 MB quota, blown by an embedded photo.
      setStorageError(
        "Vos CV n'ont pas pu être enregistrés localement (espace de stockage insuffisant). Utilisez une photo plus légère ou supprimez d'anciens CV."
      );
    }
  };

  const saveCV = (data) => {
    const newCV = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      isPaid: false
    };
    commit(newCV, [newCV, ...cvHistory]);
    return newCV;
  };

  const updateCV = (cvId, updates) => {
    const nextHistory = cvHistory.map(cv => (cv.id === cvId ? { ...cv, ...updates } : cv));
    const nextCvData = cvData && cvData.id === cvId ? { ...cvData, ...updates } : cvData;
    commit(nextCvData, nextHistory);
  };

  const markCVAsPaid = (cvId) => {
    updateCV(cvId, { isPaid: true, paidAt: new Date().toISOString() });
  };

  const selectCV = (cv) => {
    commit(cv, cvHistory);
  };

  const deleteCV = (cvId) => {
    const nextHistory = cvHistory.filter(cv => cv.id !== cvId);
    const nextCvData = cvData && cvData.id === cvId ? null : cvData;
    commit(nextCvData, nextHistory);
  };

  const clearCVs = () => {
    setCvData(null);
    setAnalysisResult(null);
    setCvHistory([]);
    setStorageError('');
    try {
      if (storageKey) localStorage.removeItem(storageKey);
    } catch {
      // Nothing to clean up if storage is unavailable.
    }
  };

  const analyzeCV = (file) => {
    // Simulate AI analysis
    const analysis = {
      fileName: file?.name,
      score: Math.floor(Math.random() * 40) + 60,
      strengths: [
        'Structure claire et professionnelle',
        'Expériences pertinentes bien détaillées',
        'Compétences techniques valorisées'
      ],
      improvements: [
        'Ajouter des chiffres aux réalisations',
        'Personnaliser le profil professionnel',
        'Optimiser les mots-clés sectoriels'
      ],
      keywords: ['Management', 'Leadership', 'Innovation', 'Résultats'],
      atsCompatibility: 85
    };
    setAnalysisResult(analysis);
    return analysis;
  };

  const generateCV = async (formData) => {
    // Editing an existing CV updates it in place instead of piling up
    // duplicates in the history.
    const existing = formData.id && cvHistory.find(cv => cv.id === formData.id);
    if (existing) {
      const merged = { ...existing, ...formData, updatedAt: new Date().toISOString() };
      updateCV(existing.id, merged);
      return merged;
    }
    return saveCV(formData);
  };

  const adaptCVToJob = async (jobDescription, currentCV) => {
    if (!currentCV) {
      throw new Error("Aucun CV à adapter. Créez d'abord un CV.");
    }

    // Simulate AI adaptation
    const adaptedCV = {
      ...currentCV,
      summary: `${currentCV.summary || ''} Expertise particulièrement adaptée aux exigences du poste ciblé.`.trim(),
      jobDescription,
      matchScore: Math.floor(Math.random() * 20) + 80,
      adaptedAt: new Date().toISOString()
    };

    return saveCV(adaptedCV);
  };

  const value = {
    cvData,
    analysisResult,
    cvHistory,
    storageError,
    saveCV,
    updateCV,
    markCVAsPaid,
    selectCV,
    deleteCV,
    clearCVs,
    analyzeCV,
    generateCV,
    adaptCVToJob,
    setAnalysisResult
  };

  return (
    <CVContext.Provider value={value}>
      {children}
    </CVContext.Provider>
  );
};
