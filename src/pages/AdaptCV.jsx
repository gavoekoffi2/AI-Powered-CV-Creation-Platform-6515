import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import { useCV } from '../contexts/CVContext';

const { FiTarget, FiSave, FiFileText, FiTrendingUp } = FiIcons;

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const AdaptCV = () => {
  const [cvFile, setCvFile] = useState(null);
  const [jobFile, setJobFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [processing, setProcessing] = useState(false);
  const [matchScore, setMatchScore] = useState(null);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);
  const { adaptCVToJob, cvData } = useCV();
  const navigate = useNavigate();
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  /** Validates a PDF upload, returning an error message or ''. */
  const validatePdf = (file) => {
    if (!file) return 'Aucun fichier sélectionné.';
    if (file.type !== 'application/pdf') return 'Seuls les fichiers PDF sont acceptés.';
    if (file.size > MAX_FILE_SIZE) return 'Le fichier ne doit pas dépasser 10 Mo.';
    return '';
  };

  const handleCVUpload = (file) => {
    const validationError = validatePdf(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setCvFile(file);
  };

  const handleJobUpload = (file) => {
    const validationError = validatePdf(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setJobFile(file);
    // Simulate PDF text extraction
    setJobDescription("Nous recherchons un développeur Full Stack expérimenté pour rejoindre notre équipe dynamique. Le candidat idéal possède une solide expérience en React, Node.js, et dans la gestion de bases de données. Une connaissance des méthodologies Agile est un plus.");
  };

  const handleAdaptation = async () => {
    setProcessing(true);
    // Simulate AI processing
    timer.current = setTimeout(() => {
      const score = Math.floor(Math.random() * 20) + 80;
      setMatchScore(score);
      setProcessing(false);
      setStep(3);
    }, 3000);
  };
  
  const handleFinalGeneration = async () => {
    if (!cvData) {
      setError("L'adaptation s'applique à un CV créé sur la plateforme. Créez d'abord votre CV, puis revenez sur cette page.");
      return;
    }

    setProcessing(true);
    setError('');
    try {
      await adaptCVToJob(jobDescription, cvData);
      navigate('/preview-cv');
    } catch (err) {
      setError(err.message || "Erreur lors de l'adaptation du CV.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Adapter votre CV à une offre</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Optimisez votre CV automatiquement pour une offre d'emploi spécifique et maximisez vos chances d'être sélectionné.
          </p>
        </motion.div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            {[1, 2, 3].map(num => (
              <div key={num} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${step >= num ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-300 text-gray-400'}`}>
                  {num}
                </div>
                {num < 3 && <div className={`w-16 h-1 mx-2 ${step > num ? 'bg-blue-600' : 'bg-gray-300'}`}></div>}
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="max-w-2xl mx-auto mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-center">
            {error}
          </div>
        )}

        {!cvData && step === 1 && (
          <div className="max-w-2xl mx-auto mb-6 bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg text-center">
            L'adaptation s'applique à un CV créé sur la plateforme.{' '}
            <button onClick={() => navigate('/create-cv?new=1')} className="underline font-medium">
              Créer mon CV
            </button>
          </div>
        )}

        {/* Step 1: Upload Files */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            {/* CV Upload */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Votre CV actuel</h2>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-gray-400 transition-colors">
                <SafeIcon icon={FiFileText} className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                {cvFile ? (
                  <div className="space-y-2">
                    <p className="font-medium text-gray-900">{cvFile.name}</p>
                    <p className="text-sm text-gray-600">CV téléchargé</p>
                    <button onClick={() => setCvFile(null)} className="text-red-600 hover:text-red-700 text-sm underline">Supprimer</button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-gray-600">Téléchargez votre CV</p>
                    <label className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg cursor-pointer hover:bg-blue-700 transition-colors">
                      Choisir le fichier
                      <input type="file" className="hidden" accept=".pdf" onChange={(e) => handleCVUpload(e.target.files[0])} />
                    </label>
                    <p className="text-sm text-gray-500">Format: PDF</p>
                  </div>
                )}
              </div>
            </div>

            {/* Job Upload */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Offre d'emploi</h2>
              <div className="space-y-4">
                {/* PDF Upload */}
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-gray-400 transition-colors">
                  <SafeIcon icon={FiTarget} className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                  {jobFile ? (
                    <div className="space-y-2">
                      <p className="font-medium text-gray-900">{jobFile.name}</p>
                      <p className="text-sm text-gray-600">Offre téléchargée</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-gray-600">Télécharger l'offre (PDF)</p>
                      <label className="inline-block bg-green-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-green-700 transition-colors text-sm">
                        Choisir le fichier
                        <input type="file" className="hidden" accept=".pdf" onChange={(e) => handleJobUpload(e.target.files[0])} />
                      </label>
                    </div>
                  )}
                </div>
                <div className="text-center text-gray-500">ou</div>
                {/* Text Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Coller la description du poste</label>
                  <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    rows="6"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Collez ici la description complète du poste..."
                  />
                </div>
              </div>
            </div>

            {/* Continue Button */}
            <div className="lg:col-span-2 flex justify-center">
              <button
                onClick={() => setStep(2)}
                disabled={!cvFile || (!jobFile && !jobDescription.trim())}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Analyser la compatibilité
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 2: Analysis */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl shadow-xl p-8"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Analyse de compatibilité</h2>
            {processing ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                <p className="text-lg font-medium text-gray-900 mb-2">Analyse en cours...</p>
                <p className="text-gray-600">Notre IA compare votre CV avec les exigences du poste</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="text-center">
                   <button
                    onClick={handleAdaptation}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-4 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center space-x-2 mx-auto"
                  >
                    <SafeIcon icon={FiTrendingUp} className="w-5 h-5" />
                    <span>Lancer l'analyse</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                  <div className="bg-blue-50 rounded-lg p-6">
                      <h3 className="font-semibold text-gray-900 mb-3">Votre CV</h3>
                      <div className="space-y-2 text-sm">
                          <div className="flex items-center justify-between">
                              <span className="text-gray-600">Fichier:</span>
                              <span className="text-gray-900">{cvFile?.name}</span>
                          </div>
                          <div className="flex items-center justify-between">
                              <span className="text-gray-600">Taille:</span>
                              <span className="text-gray-900">{cvFile ? `${(cvFile.size / 1024 / 1024).toFixed(1)} MB` : '-'}</span>
                          </div>
                      </div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-6">
                      <h3 className="font-semibold text-gray-900 mb-3">Offre d'emploi</h3>
                      <div className="space-y-2 text-sm">
                          <div className="flex items-center justify-between">
                              <span className="text-gray-600">Source:</span>
                              <span className="text-gray-900">{jobFile ? 'Fichier PDF' : 'Texte collé'}</span>
                          </div>
                          <div className="flex items-center justify-between">
                              <span className="text-gray-600">Mots-clés détectés:</span>
                              <span className="text-gray-900">React, Node.js, Agile</span>
                          </div>
                      </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Step 3: Results & Generate */}
        {step === 3 && matchScore && (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl shadow-xl p-8"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Résultats d'analyse</h2>

            {/* Match Score */}
            <div className="text-center mb-8">
              <div className={`text-6xl font-bold mb-2 ${matchScore >= 80 ? 'text-green-600' : matchScore >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                {matchScore}%
              </div>
              <p className="text-lg text-gray-600">Compatibilité avec l'offre</p>
            </div>

            {/* Recommendations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-green-50 rounded-lg p-6">
                <h3 className="font-semibold text-green-800 mb-3">Points forts détectés</h3>
                <ul className="space-y-2 text-sm text-green-700">
                  <li>• Expérience en développement web</li>
                  <li>• Maîtrise des technologies demandées</li>
                  <li>• Profil technique correspondant</li>
                </ul>
              </div>
              <div className="bg-yellow-50 rounded-lg p-6">
                <h3 className="font-semibold text-yellow-800 mb-3">Améliorations suggérées</h3>
                <ul className="space-y-2 text-sm text-yellow-700">
                  <li>• Ajouter l'expérience Agile</li>
                  <li>• Mettre en avant React/Node.js</li>
                  <li>• Personnaliser le profil</li>
                </ul>
              </div>
            </div>

            {/* Adaptation Preview */}
            <div className="bg-blue-50 rounded-lg p-6 mb-8">
              <h3 className="font-semibold text-blue-800 mb-3">Adaptations qui seront appliquées</h3>
              <div className="space-y-2 text-sm text-blue-700">
                <p>✓ Réorganisation des compétences selon les priorités du poste</p>
                <p>✓ Mise en avant des expériences les plus pertinentes</p>
                <p>✓ Optimisation des mots-clés pour les systèmes ATS</p>
                <p>✓ Personnalisation du profil professionnel</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <button onClick={() => setStep(1)} className="flex-1 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
                Modifier les fichiers
              </button>
              <button
                onClick={handleFinalGeneration}
                disabled={processing}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg font-semibold hover:from-green-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
              >
                {processing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Génération...</span>
                  </>
                ) : (
                  <>
                    <SafeIcon icon={FiSave} className="w-5 h-5" />
                    <span>Générer le CV adapté</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AdaptCV;