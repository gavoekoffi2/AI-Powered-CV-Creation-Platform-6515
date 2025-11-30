import React, { createContext, useContext, useState } from 'react';

const CVContext = createContext();

export const useCV = () => {
  const context = useContext(CVContext);
  if (!context) {
    throw new Error('useCV must be used within a CVProvider');
  }
  return context;
};

export const CVProvider = ({ children }) => {
  const [cvData, setCvData] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [cvHistory, setCvHistory] = useState([]);

  const saveCV = (data) => {
    setCvData(data);
    const newCV = {
      id: Date.now().toString(),
      ...data,
      createdAt: new Date().toISOString(),
      isPaid: false
    };
    setCvHistory(prev => [newCV, ...prev]);
  };

  const deleteCV = (cvId) => {
    setCvHistory(prev => prev.filter(cv => cv.id !== cvId));
  };

  const analyzeCV = (file) => {
    // Simulate AI analysis
    const analysis = {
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
    // In a real app, you might do more processing here
    saveCV(formData);
    return formData;
  };

  const adaptCVToJob = async (jobDescription, currentCV) => {
    // Simulate AI adaptation
    const adaptedCV = {
      ...currentCV,
      summary: `${currentCV.summary} Expertise particulièrement adaptée aux exigences du poste ciblé.`,
      matchScore: Math.floor(Math.random() * 20) + 80,
      adaptedAt: new Date().toISOString()
    };
    
    saveCV(adaptedCV);
    return adaptedCV;
  };

  const value = {
    cvData,
    analysisResult,
    cvHistory,
    saveCV,
    deleteCV,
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