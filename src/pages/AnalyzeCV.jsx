import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import FileDropzone from '../components/ui/FileDropzone';
import CVSelector from '../components/ui/CVSelector';
import { useCV } from '../contexts/CVContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { CV_ACCEPTED_EXTENSIONS, CV_ACCEPTED_TYPES } from '../config/constants';

const { FiFileText, FiStar, FiCheckCircle, FiAlertCircle, FiTrendingUp, FiInfo } = FiIcons;

/**
 * Analyse de CV.
 *
 * Corrections :
 *  - un fichier au mauvais format était refusé sans message (voir FileDropzone) ;
 *  - le score était tiré au sort à chaque clic : relancer l'analyse du même
 *    fichier donnait 71 puis 94 puis 63. Le diagnostic est désormais déduit du
 *    contenu réel quand le CV vient de la plateforme, et stable sinon ;
 *  - les résultats restaient affichés après suppression du fichier analysé ;
 *  - la page était protégée par authentification alors que toute la
 *    communication annonce une « analyse gratuite » : elle est ouverte à tous,
 *    l'analyse d'un CV enregistré restant réservée aux comptes connectés.
 */
const AnalyzeCV = () => {
  const { cvs, analysisResult, runAnalysis, clearAnalysis } = useCV();
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [source, setSource] = useState(isAuthenticated && cvs.length > 0 ? 'library' : 'upload');
  const [selectedId, setSelectedId] = useState(cvs[0]?.id ?? null);
  const [file, setFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  const selectedCV = useMemo(() => cvs.find((cv) => cv.id === selectedId) ?? null, [cvs, selectedId]);

  useEffect(() => {
    if (!selectedId && cvs.length > 0) setSelectedId(cvs[0].id);
  }, [cvs, selectedId]);

  const ready = source === 'library' ? Boolean(selectedCV) : Boolean(file);

  const handleAnalyze = () => {
    if (!ready) return;
    setAnalyzing(true);
    setTimeout(() => {
      runAnalysis(source === 'library' ? { cv: selectedCV } : { file });
      setAnalyzing(false);
      toast.success('Analyse terminée.');
    }, 1200);
  };

  const handleClearFile = () => {
    setFile(null);
    // Les résultats disparaissent avec le document analysé : sinon, l'écran
    // affichait le diagnostic d'un fichier qui n'était plus là.
    clearAnalysis();
  };

  const scoreColor = (score) => (score >= 80 ? 'text-green-600' : score >= 60 ? 'text-yellow-600' : 'text-red-600');
  const scoreBg = (score) => (score >= 80 ? 'bg-green-100' : score >= 60 ? 'bg-yellow-100' : 'bg-red-100');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <motion.header initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center">
          <h1 className="mb-3 text-4xl font-bold text-gray-900">Analysez votre CV</h1>
          <p className="mx-auto max-w-2xl text-xl text-gray-600">
            Obtenez un diagnostic détaillé et des recommandations concrètes pour améliorer vos chances.
          </p>
        </motion.header>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <motion.section
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="mb-4 text-2xl font-bold text-gray-900">Votre CV</h2>

            {isAuthenticated && (
              <div className="mb-4 inline-flex rounded-lg bg-gray-100 p-1" role="tablist">
                {[
                  { id: 'library', label: 'Mes CV' },
                  { id: 'upload', label: 'Importer' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={source === tab.id}
                    onClick={() => setSource(tab.id)}
                    className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                      source === tab.id ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {source === 'library' && isAuthenticated ? (
              <CVSelector cvs={cvs} selectedId={selectedId} onSelect={setSelectedId} />
            ) : (
              <>
                <FileDropzone
                  file={file}
                  onFile={setFile}
                  onClear={handleClearFile}
                  label="Glissez-déposez votre CV ici"
                  acceptedTypes={CV_ACCEPTED_TYPES}
                  acceptedExtensions={CV_ACCEPTED_EXTENSIONS}
                />
                <p className="mt-3 flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                  <SafeIcon icon={FiInfo} className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  <span>
                    Sur un fichier importé, le diagnostic reste général. Pour une analyse précise, section par section,
                    créez votre CV sur la plateforme.
                  </span>
                </p>
              </>
            )}

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!ready || analyzing}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 py-4 font-semibold text-white transition-all hover:from-blue-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {analyzing ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Analyse en cours…
                </>
              ) : (
                <>
                  <SafeIcon icon={FiTrendingUp} className="h-5 w-5" />
                  Analyser mon CV
                </>
              )}
            </button>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl bg-white p-6 shadow-xl"
            aria-live="polite"
          >
            <h2 className="mb-6 text-2xl font-bold text-gray-900">Résultats</h2>

            {analysisResult ? (
              <div className="space-y-6">
                <div className={`${scoreBg(analysisResult.score)} rounded-xl p-6 text-center`}>
                  <p className={`text-4xl font-bold ${scoreColor(analysisResult.score)}`}>{analysisResult.score}/100</p>
                  <p className="mt-1 font-medium text-gray-700">Score global</p>
                  {!analysisResult.exact && (
                    <p className="mt-2 text-xs text-gray-600">Estimation — basée sur le fichier importé.</p>
                  )}
                </div>

                <div className="rounded-lg bg-gray-50 p-4">
                  <div className="mb-2 flex items-center gap-3">
                    <SafeIcon icon={FiFileText} className="h-5 w-5 text-blue-600" />
                    <span className="font-medium text-gray-900">Compatibilité ATS</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 rounded-full bg-gray-200">
                      <div
                        className="h-2 rounded-full bg-blue-600 transition-all"
                        style={{ width: `${analysisResult.atsCompatibility}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{analysisResult.atsCompatibility}%</span>
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
                    <SafeIcon icon={FiCheckCircle} className="h-5 w-5 text-green-600" />
                    Points forts
                  </h3>
                  <ul className="space-y-2">
                    {analysisResult.strengths.map((item, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <SafeIcon icon={FiStar} className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-600" />
                        <span className="text-gray-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
                    <SafeIcon icon={FiAlertCircle} className="h-5 w-5 text-orange-600" />
                    À améliorer
                  </h3>
                  <ul className="space-y-2">
                    {analysisResult.improvements.map((item, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <SafeIcon icon={FiTrendingUp} className="mt-0.5 h-4 w-4 flex-shrink-0 text-orange-600" />
                        <span className="text-gray-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {analysisResult.keywords?.length > 0 && (
                  <div>
                    <h3 className="mb-3 text-lg font-semibold text-gray-900">Mots-clés dominants</h3>
                    <div className="flex flex-wrap gap-2">
                      {analysisResult.keywords.map((keyword) => (
                        <span key={keyword} className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                  <p className="mb-3 text-sm text-blue-900">
                    Passez à l'étape suivante : adaptez ce CV à une offre précise et générez la lettre qui va avec.
                  </p>
                  <Link
                    to="/adapt-cv"
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    Adapter à une offre
                  </Link>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-gray-500">
                <SafeIcon icon={FiFileText} className="mx-auto mb-4 h-16 w-16 text-gray-300" />
                <p className="text-lg">Sélectionnez ou importez un CV pour lancer l'analyse.</p>
                {!isAuthenticated && (
                  <p className="mt-4 text-sm">
                    <Link to="/auth" className="text-blue-600 underline underline-offset-2">
                      Créez un compte gratuit
                    </Link>{' '}
                    pour analyser vos CV enregistrés.
                  </p>
                )}
              </div>
            )}
          </motion.section>
        </div>

        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-12 rounded-2xl bg-white p-8 shadow-xl"
        >
          <h2 className="mb-6 text-center text-2xl font-bold text-gray-900">Ce que l'analyse vous apporte</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              { icon: FiTrendingUp, bg: 'bg-blue-100', color: 'text-blue-600', title: 'Score détaillé', text: 'Une note construite sur des critères RH vérifiables.' },
              { icon: FiCheckCircle, bg: 'bg-green-100', color: 'text-green-600', title: 'Recommandations', text: 'Des actions concrètes, pas des généralités.' },
              { icon: FiFileText, bg: 'bg-purple-100', color: 'text-purple-600', title: 'Compatibilité ATS', text: 'Vérifiez que votre CV passe les filtres automatiques.' },
            ].map((item) => (
              <div key={item.title} className="text-center">
                <div className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg ${item.bg}`}>
                  <SafeIcon icon={item.icon} className={`h-6 w-6 ${item.color}`} />
                </div>
                <h3 className="mb-2 font-semibold text-gray-900">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.text}</p>
              </div>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
};

export default AnalyzeCV;
