import React, { createContext, useContext, useState, useEffect } from 'react';

const CVContext = createContext();

const STORAGE_KEY = 'cvai:cv-state';

export const useCV = () => {
  const context = useContext(CVContext);
  if (!context) {
    throw new Error('useCV must be used within a CVProvider');
  }
  return context;
};

/**
 * Reads the persisted CV state. Returns an empty state when nothing is stored
 * or when the stored payload is unusable (corrupted, quota-cleared, ...).
 */
const readStoredState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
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
  const [{ cvData: initialCvData, cvHistory: initialHistory }] = useState(readStoredState);
  const [cvData, setCvData] = useState(initialCvData);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [cvHistory, setCvHistory] = useState(initialHistory);

  // Persist across reloads: the auth token survives a refresh, so the CVs
  // attached to that session have to survive it too.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ cvData, cvHistory }));
    } catch {
      // Storage full or unavailable (private mode): keep working in memory.
    }
  }, [cvData, cvHistory]);

  const saveCV = (data) => {
    const newCV = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      isPaid: false
    };
    setCvData(newCV);
    setCvHistory(prev => [newCV, ...prev]);
    return newCV;
  };

  const updateCV = (cvId, updates) => {
    setCvHistory(prev => prev.map(cv => (cv.id === cvId ? { ...cv, ...updates } : cv)));
    setCvData(prev => (prev && prev.id === cvId ? { ...prev, ...updates } : prev));
  };

  const markCVAsPaid = (cvId) => {
    updateCV(cvId, { isPaid: true, paidAt: new Date().toISOString() });
  };

  const selectCV = (cv) => {
    setCvData(cv);
  };

  const deleteCV = (cvId) => {
    setCvHistory(prev => prev.filter(cv => cv.id !== cvId));
    setCvData(prev => (prev && prev.id === cvId ? null : prev));
  };

  const clearCVs = () => {
    setCvData(null);
    setAnalysisResult(null);
    setCvHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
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
    saveCV,
    updateCV,
    markCVAsPaid,
    selectCV,
    deleteCV,
    clearCVs,
    analyzeCV,
    generateCV,
    adaptCVToJob,
    setCvData,
    setAnalysisResult
  };

  return (
    <CVContext.Provider value={value}>
      {children}
    </CVContext.Provider>
  );
};
