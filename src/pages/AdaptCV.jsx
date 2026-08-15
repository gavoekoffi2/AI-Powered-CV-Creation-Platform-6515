import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import StepProgress from '../components/ui/StepProgress';
import FileDropzone from '../components/ui/FileDropzone';
import CVSelector from '../components/ui/CVSelector';
import { useCV } from '../contexts/CVContext';
import { useToast } from '../contexts/ToastContext';
import { useSessionState } from '../hooks/useSessionState';
import { computeMatchScore, guessJobTitle } from '../utils/ai';
import { JOB_ACCEPTED_EXTENSIONS, JOB_ACCEPTED_TYPES, CV_ACCEPTED_EXTENSIONS, CV_ACCEPTED_TYPES } from '../config/constants';

const { FiTarget, FiFileText, FiMail, FiCheck, FiAlertTriangle, FiArrowLeft, FiArrowRight, FiZap } = FiIcons;

const STEPS = ['Vos documents', 'Analyse de compatibilité', 'Documents à générer'];

const MIN_JOB_LENGTH = 80;

/**
 * Adapter son CV à une offre — et en tirer la lettre de motivation.
 *
 * Ce que corrige cette réécriture :
 *
 *  1. ÉTAPE EN DOUBLE. L'utilisateur cliquait « Analyser la compatibilité »,
 *     arrivait à l'étape 2… qui ne contenait qu'un second bouton « Lancer
 *     l'analyse ». Deux clics pour une seule intention. L'analyse démarre
 *     désormais toute seule à l'entrée de l'étape.
 *
 *  2. BOUTON SANS EFFET. « Générer le CV adapté » appelait
 *     `adaptCVToJob(jobDescription, cvData)` avec `cvData` à `null` dans le cas
 *     normal (l'utilisateur avait importé un PDF, il n'avait pas de CV en
 *     mémoire). Le `${currentCV.summary}` levait une TypeError avalée par un
 *     `catch` qui se contentait d'un `console.error` : rien ne se passait à
 *     l'écran, sans la moindre explication.
 *
 *  3. FAUSSE EXTRACTION. Importer une offre en PDF injectait un texte codé en
 *     dur (« développeur Full Stack… React, Node.js ») : quelle que soit
 *     l'offre déposée, l'analyse portait sur cette annonce fictive, et les
 *     « mots-clés détectés » affichés étaient toujours les mêmes.
 *
 *  4. LETTRE DE MOTIVATION ABSENTE. Le parcours réclamait le CV *et* l'offre —
 *     exactement ce qu'il faut pour une lettre — mais ne la produisait jamais.
 *
 *  5. Le score de compatibilité était un `Math.random()`.
 */
const AdaptCV = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { cvs, getCV, adaptToOffer } = useCV();

  const [state, setState, resetState] = useSessionState('adapt-cv', {
    step: 0,
    source: 'library',
    selectedCVId: null,
    jobDescription: '',
    company: '',
    wantCV: true,
    wantLetter: true,
  });

  // Un objet File n'est pas sérialisable : il reste en mémoire locale.
  const [cvFile, setCvFile] = useState(null);
  const [jobFile, setJobFile] = useState(null);
  const [jobFileNotice, setJobFileNotice] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const analysisTimer = useRef(null);

  const { step, source, selectedCVId, jobDescription, company, wantCV, wantLetter } = state;
  const patch = useCallback((changes) => setState((current) => ({ ...current, ...changes })), [setState]);

  const selectedCV = useMemo(() => getCV(selectedCVId), [getCV, selectedCVId]);
  const hasStructuredCV = Boolean(source === 'library' && selectedCV);

  // Présélection du CV le plus récent : l'utilisateur n'a rien à faire dans le
  // cas le plus fréquent.
  useEffect(() => {
    if (!selectedCVId && cvs.length > 0) {
      patch({ selectedCVId: cvs[0].id });
    }
  }, [cvs, selectedCVId, patch]);

  useEffect(() => () => clearTimeout(analysisTimer.current), []);

  const jobReady = jobDescription.trim().length >= MIN_JOB_LENGTH;
  const cvReady = hasStructuredCV || Boolean(cvFile);
  const canContinue = cvReady && jobReady;

  const runAnalysis = useCallback(() => {
    setAnalyzing(true);
    setAnalysis(null);

    // Le délai simule le traitement serveur à venir ; le calcul, lui, est réel.
    analysisTimer.current = setTimeout(() => {
      const result = computeMatchScore({
        cv: hasStructuredCV ? selectedCV : null,
        jobDescription,
        fileSignature: cvFile ? `${cvFile.name}:${cvFile.size}` : null,
      });
      setAnalysis({ ...result, jobTitle: guessJobTitle(jobDescription) });
      setAnalyzing(false);
    }, 1200);
  }, [hasStructuredCV, selectedCV, jobDescription, cvFile]);

  // L'analyse démarre à l'entrée de l'étape 2 — plus de second bouton.
  useEffect(() => {
    if (step === 1 && !analysis && !analyzing) {
      runAnalysis();
    }
  }, [step, analysis, analyzing, runAnalysis]);

  const handleJobFile = async (file) => {
    setJobFile(file);
    const isText = file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt');

    if (!isText) {
      // Honnêteté : sans backend, le contenu d'un PDF n'est pas lisible ici.
      setJobFileNotice(
        "L'extraction automatique n'est pas encore disponible pour ce format. Copiez-collez le texte de l'offre ci-dessous pour obtenir une analyse fiable."
      );
      return;
    }

    try {
      const text = await file.text();
      setJobFileNotice('');
      patch({ jobDescription: text.trim() });
      toast.success("Offre importée : le texte est modifiable ci-dessous.");
    } catch (error) {
      console.error('[adapt-cv] Lecture du fichier impossible', error);
      setJobFileNotice("Impossible de lire ce fichier. Collez le texte de l'offre ci-dessous.");
    }
  };

  const goToAnalysis = () => {
    setAnalysis(null);
    patch({ step: 1 });
  };

  const handleGenerate = async () => {
    if (!wantCV && !wantLetter) {
      toast.error('Sélectionnez au moins un document à générer.');
      return;
    }
    if (!selectedCV) {
      toast.error('Sélectionnez le CV à adapter pour générer vos documents.');
      return;
    }

    setGenerating(true);
    try {
      const created = adaptToOffer({
        baseCV: selectedCV,
        jobDescription,
        company: company.trim(),
        withCoverLetter: wantLetter,
      });
      toast.success(
        wantLetter && wantCV
          ? 'CV adapté et lettre de motivation générés.'
          : wantLetter
            ? 'Lettre de motivation générée.'
            : 'CV adapté généré.'
      );
      // Le parcours est terminé : on repart d'une page propre à la prochaine visite.
      resetState();
      navigate(`/preview-cv/${created.id}${wantLetter && !wantCV ? '?doc=letter' : ''}`);
    } catch (error) {
      // Plus de plantage silencieux : l'utilisateur voit toujours ce qui bloque.
      console.error("[adapt-cv] Échec de l'adaptation", error);
      toast.error("La génération a échoué. Vérifiez que votre CV et l'offre sont bien renseignés.");
    } finally {
      setGenerating(false);
    }
  };

  const scoreColor = (score) => (score >= 80 ? 'text-green-600' : score >= 60 ? 'text-yellow-600' : 'text-red-600');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <motion.header initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center">
          <h1 className="mb-3 text-4xl font-bold text-gray-900">Adapter votre CV à une offre</h1>
          <p className="mx-auto max-w-2xl text-xl text-gray-600">
            Déposez votre CV et l'offre visée : nous réorganisons votre CV autour des attentes du poste et rédigeons
            votre lettre de motivation.
          </p>
        </motion.header>

        <StepProgress
          steps={STEPS}
          current={step}
          maxReached={step}
          onStepClick={(index) => index < step && patch({ step: index })}
        />

        {/* L'offre saisie est conservée pendant la session : ce bouton permet
            de repartir d'une nouvelle candidature sans vider le navigateur. */}
        {step > 0 && (
          <div className="mb-4 text-right">
            <button
              type="button"
              onClick={() => {
                resetState();
                setAnalysis(null);
                setCvFile(null);
                setJobFile(null);
                setJobFileNotice('');
              }}
              className="text-sm text-gray-600 underline underline-offset-2 hover:text-blue-600"
            >
              Recommencer avec une autre offre
            </button>
          </div>
        )}

        {/* ÉTAPE 1 — Documents */}
        {step === 0 && (
          <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <section className="rounded-2xl bg-white p-6 shadow-xl">
              <h2 className="mb-1 text-xl font-bold text-gray-900">1. Votre CV</h2>
              <p className="mb-4 text-sm text-gray-600">
                Choisissez un CV déjà créé ici — c'est ce qui permet une adaptation précise, mot-clé par mot-clé.
              </p>

              <div className="mb-4 inline-flex rounded-lg bg-gray-100 p-1" role="tablist">
                {[
                  { id: 'library', label: 'Mes CV' },
                  { id: 'upload', label: 'Importer un fichier' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={source === tab.id}
                    onClick={() => patch({ source: tab.id })}
                    className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                      source === tab.id ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {source === 'library' ? (
                <CVSelector
                  cvs={cvs}
                  selectedId={selectedCVId}
                  onSelect={(id) => patch({ selectedCVId: id })}
                  emptyHint="Aucun CV enregistré pour l'instant. Créez-en un pour profiter de l'adaptation complète."
                />
              ) : (
                <>
                  <FileDropzone
                    file={cvFile}
                    onFile={setCvFile}
                    onClear={() => setCvFile(null)}
                    label="Glissez-déposez votre CV ici"
                    acceptedTypes={CV_ACCEPTED_TYPES}
                    acceptedExtensions={CV_ACCEPTED_EXTENSIONS}
                    icon={FiFileText}
                    compact
                  />
                  <p className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                    <SafeIcon icon={FiAlertTriangle} className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    <span>
                      À partir d'un fichier importé, nous fournissons une <strong>estimation</strong> de compatibilité.
                      Pour générer le CV adapté et la lettre, il faut un CV créé sur la plateforme.
                    </span>
                  </p>
                </>
              )}
            </section>

            <section className="rounded-2xl bg-white p-6 shadow-xl">
              <h2 className="mb-1 text-xl font-bold text-gray-900">2. L'offre d'emploi</h2>
              <p className="mb-4 text-sm text-gray-600">
                Collez l'annonce complète : plus le texte est détaillé, plus l'analyse et la lettre sont justes.
              </p>

              <label htmlFor="job-description" className="mb-1.5 block text-sm font-medium text-gray-700">
                Description du poste
              </label>
              <textarea
                id="job-description"
                value={jobDescription}
                onChange={(event) => patch({ jobDescription: event.target.value })}
                rows="8"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Collez ici l'intitulé, les missions, le profil recherché…"
              />
              <p className={`mt-1.5 text-sm ${jobReady ? 'text-green-600' : 'text-gray-500'}`}>
                {jobDescription.trim().length} caractères
                {jobReady ? ' — suffisant pour l’analyse' : ` — ${MIN_JOB_LENGTH} minimum`}
              </p>

              <div className="mt-4">
                <label htmlFor="company" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Entreprise <span className="font-normal text-gray-500">(facultatif, utilisé dans la lettre)</span>
                </label>
                <input
                  id="company"
                  type="text"
                  value={company}
                  onChange={(event) => patch({ company: event.target.value })}
                  placeholder="Ex : Société Générale Togo"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <details className="mt-4 rounded-lg border border-gray-200 p-4">
                <summary className="cursor-pointer text-sm font-medium text-gray-700">
                  Importer l'offre depuis un fichier
                </summary>
                <div className="mt-4">
                  <FileDropzone
                    file={jobFile}
                    onFile={handleJobFile}
                    onClear={() => {
                      setJobFile(null);
                      setJobFileNotice('');
                    }}
                    label="Déposez l'annonce (.txt lu automatiquement)"
                    acceptedTypes={JOB_ACCEPTED_TYPES}
                    acceptedExtensions={JOB_ACCEPTED_EXTENSIONS}
                    icon={FiTarget}
                    compact
                  />
                  {jobFileNotice && (
                    <p className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                      <SafeIcon icon={FiAlertTriangle} className="mt-0.5 h-4 w-4 flex-shrink-0" />
                      <span>{jobFileNotice}</span>
                    </p>
                  )}
                </div>
              </details>
            </section>

            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={goToAnalysis}
                disabled={!canContinue}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Analyser la compatibilité
                <SafeIcon icon={FiArrowRight} className="h-5 w-5" />
              </button>
              {!canContinue && (
                <p className="text-sm text-gray-600">
                  {!cvReady ? 'Sélectionnez ou importez votre CV' : `Ajoutez au moins ${MIN_JOB_LENGTH} caractères d'offre`}
                </p>
              )}
            </div>
          </motion.div>
        )}

        {/* ÉTAPE 2 — Analyse (automatique) */}
        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="rounded-2xl bg-white p-8 shadow-xl">
            {analyzing || !analysis ? (
              <div className="py-12 text-center" role="status" aria-live="polite">
                <div className="mx-auto mb-6 h-16 w-16 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                <p className="mb-2 text-lg font-medium text-gray-900">Analyse en cours…</p>
                <p className="text-gray-600">Nous comparons votre CV aux exigences de l'offre.</p>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="text-center">
                  <p className="text-sm font-medium uppercase tracking-wide text-gray-500">Compatibilité avec l'offre</p>
                  <p className={`text-6xl font-bold ${scoreColor(analysis.score)}`}>{analysis.score}%</p>
                  {analysis.jobTitle && <p className="mt-2 text-gray-600">Poste analysé : {analysis.jobTitle}</p>}
                  {!analysis.exact && (
                    <p className="mx-auto mt-3 max-w-lg rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                      Estimation basée sur le fichier importé : sélectionnez un CV de la plateforme pour un score calculé
                      sur votre contenu réel.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="rounded-lg bg-green-50 p-6">
                    <h3 className="mb-3 font-semibold text-green-800">
                      Mots-clés déjà présents ({analysis.matched.length})
                    </h3>
                    {analysis.matched.length ? (
                      <div className="flex flex-wrap gap-2">
                        {analysis.matched.map((keyword) => (
                          <span key={keyword} className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-800">
                            {keyword}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-green-700">Aucun mot-clé commun détecté pour le moment.</p>
                    )}
                  </div>

                  <div className="rounded-lg bg-yellow-50 p-6">
                    <h3 className="mb-3 font-semibold text-yellow-800">À renforcer</h3>
                    {analysis.missing.length ? (
                      <div className="flex flex-wrap gap-2">
                        {analysis.missing.map((keyword) => (
                          <span key={keyword} className="rounded-full bg-yellow-100 px-3 py-1 text-sm text-yellow-800">
                            {keyword}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-yellow-700">Votre CV couvre tous les mots-clés repérés. Excellent.</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
                  <button
                    type="button"
                    onClick={() => patch({ step: 0 })}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-6 py-3 text-gray-700 transition-colors hover:bg-gray-50"
                  >
                    <SafeIcon icon={FiArrowLeft} className="h-4 w-4" />
                    Modifier mes documents
                  </button>
                  <button
                    type="button"
                    onClick={() => patch({ step: 2 })}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
                  >
                    Choisir mes documents
                    <SafeIcon icon={FiArrowRight} className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* ÉTAPE 3 — Livrables */}
        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="rounded-2xl bg-white p-8 shadow-xl">
            <h2 className="mb-2 text-2xl font-bold text-gray-900">Que souhaitez-vous générer ?</h2>
            <p className="mb-6 text-gray-600">Les deux documents sont produits à partir de votre CV et de l'offre.</p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                {
                  key: 'wantCV',
                  checked: wantCV,
                  icon: FiFileText,
                  title: 'CV adapté',
                  description: 'Compétences et expériences réordonnées selon les priorités du poste, résumé personnalisé.',
                },
                {
                  key: 'wantLetter',
                  checked: wantLetter,
                  icon: FiMail,
                  title: 'Lettre de motivation',
                  description: "Rédigée à partir de votre parcours et des exigences de l'annonce, prête à personnaliser.",
                },
              ].map((option) => (
                <label
                  key={option.key}
                  className={`flex cursor-pointer gap-4 rounded-xl border-2 p-5 transition-colors ${
                    option.checked ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={option.checked}
                    onChange={(event) => patch({ [option.key]: event.target.checked })}
                    className="sr-only"
                  />
                  <span
                    className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg ${
                      option.checked ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    <SafeIcon icon={option.checked ? FiCheck : option.icon} className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-semibold text-gray-900">{option.title}</span>
                    <span className="mt-1 block text-sm text-gray-600">{option.description}</span>
                  </span>
                </label>
              ))}
            </div>

            {!selectedCV && (
              <div className="mt-6 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
                <p className="mb-3 flex items-start gap-2">
                  <SafeIcon icon={FiAlertTriangle} className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  <span>
                    La génération s'appuie sur des informations structurées. Créez votre CV en quelques minutes : l'offre
                    que vous avez collée sera conservée.
                  </span>
                </p>
                <Link
                  to="/create-cv?returnTo=/adapt-cv"
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-2.5 font-medium text-white transition-colors hover:bg-amber-700"
                >
                  Créer mon CV maintenant
                  <SafeIcon icon={FiArrowRight} className="h-4 w-4" />
                </Link>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => patch({ step: 1 })}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 px-6 py-3 text-gray-700 transition-colors hover:bg-gray-50"
              >
                <SafeIcon icon={FiArrowLeft} className="h-4 w-4" />
                Retour à l'analyse
              </button>
              <button
                type="button"
                onClick={handleGenerate}
                disabled={generating || !selectedCV || (!wantCV && !wantLetter)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-green-600 to-blue-600 px-6 py-3 font-semibold text-white transition-all hover:from-green-700 hover:to-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {generating ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Génération…
                  </>
                ) : (
                  <>
                    <SafeIcon icon={FiZap} className="h-5 w-5" />
                    Générer mes documents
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
