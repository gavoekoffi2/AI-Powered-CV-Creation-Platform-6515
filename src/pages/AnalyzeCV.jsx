import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import { useCV } from '../contexts/CVContext';

const { FiUpload, FiFileText, FiStar, FiCheckCircle, FiAlertCircle, FiTrendingUp } = FiIcons;

const ACCEPTED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const AnalyzeCV = () => {
  const [file, setFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const { analysisResult, analyzeCV } = useCV();
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleFileChange = (selectedFile) => {
    if (!selectedFile) return;

    if (!ACCEPTED_TYPES.includes(selectedFile.type)) {
      setError('Formats acceptés : PDF ou DOCX.');
      return;
    }
    if (selectedFile.size > MAX_FILE_SIZE) {
      setError('Le fichier ne doit pas dépasser 10 Mo.');
      return;
    }

    setError('');
    setFile(selectedFile);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setAnalyzing(true);
    timer.current = setTimeout(() => {
      analyzeCV(file);
      setAnalyzing(false);
    }, 2000);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Analysez votre CV avec l'IA</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Obtenez une analyse détaillée de votre CV et des recommandations personnalisées pour améliorer vos chances de décrocher l'emploi idéal.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Télécharger votre CV</h2>
            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <SafeIcon icon={FiUpload} className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              {file ? (
                <div className="space-y-2">
                  <p className="text-lg font-medium text-gray-900">{file.name}</p>
                  <p className="text-sm text-gray-600">{ (file.size / 1024 / 1024).toFixed(2) } MB</p>
                  <button onClick={() => setFile(null)} className="text-red-600 hover:text-red-700 text-sm underline">Supprimer</button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-lg text-gray-600">Glissez-déposez votre CV ici ou</p>
                  <label className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg cursor-pointer hover:bg-blue-700 transition-colors">
                    Parcourir les fichiers
                    <input type="file" className="hidden" accept=".pdf,.docx" onChange={(e) => handleFileChange(e.target.files[0])} />
                  </label>
                  <p className="text-sm text-gray-500">Formats acceptés: PDF, DOCX (Max: 10MB)</p>
                </div>
              )}
            </div>
            <button
              onClick={handleAnalyze}
              disabled={!file || analyzing}
              className="w-full mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
            >
              {analyzing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Analyse en cours...</span>
                </>
              ) : (
                <>
                  <SafeIcon icon={FiTrendingUp} className="w-5 h-5" />
                  <span>Analyser mon CV</span>
                </>
              )}
            </button>
          </motion.div>

          {/* Results Section */}
          <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Résultats d'analyse</h2>
            {analysisResult ? (
              <div className="space-y-6">
                {/* Score global */}
                <div className={`${getScoreBgColor(analysisResult.score)} rounded-xl p-6 text-center`}>
                  <div className={`text-4xl font-bold ${getScoreColor(analysisResult.score)} mb-2`}>{analysisResult.score}/100</div>
                  <p className="text-gray-700 font-medium">Score global de votre CV</p>
                </div>

                {/* Compatibilité ATS */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-2">
                    <SafeIcon icon={FiFileText} className="w-5 h-5 text-blue-600" />
                    <span className="font-medium text-gray-900">Compatibilité ATS</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${analysisResult.atsCompatibility}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-700">{analysisResult.atsCompatibility}%</span>
                  </div>
                </div>

                {/* Points forts */}
                <div>
                  <h3 className="flex items-center space-x-2 text-lg font-semibold text-gray-900 mb-3">
                    <SafeIcon icon={FiCheckCircle} className="w-5 h-5 text-green-600" />
                    <span>Points forts</span>
                  </h3>
                  <ul className="space-y-2">
                    {analysisResult.strengths.map((strength, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <SafeIcon icon={FiStar} className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Améliorations suggérées */}
                <div>
                  <h3 className="flex items-center space-x-2 text-lg font-semibold text-gray-900 mb-3">
                    <SafeIcon icon={FiAlertCircle} className="w-5 h-5 text-orange-600" />
                    <span>Améliorations suggérées</span>
                  </h3>
                  <ul className="space-y-2">
                    {analysisResult.improvements.map((improvement, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <SafeIcon icon={FiTrendingUp} className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Mots-clés recommandés */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Mots-clés recommandés</h3>
                  <div className="flex flex-wrap gap-2">
                    {analysisResult.keywords.map((keyword, index) => (
                      <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <SafeIcon icon={FiFileText} className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg">Téléchargez votre CV pour obtenir une analyse détaillée</p>
                <p className="text-sm mt-2">Notre IA analysera votre CV et vous donnera des conseils personnalisés</p>
              </div>
            )}
          </motion.div>
        </div>
        
        {/* Features */}
        <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.4 }}
            className="mt-12 bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Ce que notre analyse vous apporte</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <SafeIcon icon={FiTrendingUp} className="w-6 h-6 text-blue-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Score détaillé</h3>
                    <p className="text-gray-600 text-sm">Obtenez une note précise basée sur les critères RH modernes</p>
                </div>
                <div className="text-center">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <SafeIcon icon={FiCheckCircle} className="w-6 h-6 text-green-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Recommandations IA</h3>
                    <p className="text-gray-600 text-sm">Conseils personnalisés pour optimiser votre CV</p>
                </div>
                <div className="text-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <SafeIcon icon={FiFileText} className="w-6 h-6 text-purple-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Compatibilité ATS</h3>
                    <p className="text-gray-600 text-sm">Vérifiez si votre CV passe les filtres automatiques</p>
                </div>
            </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AnalyzeCV;