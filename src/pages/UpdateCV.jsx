import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import StepProgress from '../components/ui/StepProgress';
import FileDropzone from '../components/ui/FileDropzone';
import CVSelector from '../components/ui/CVSelector';
import { useCV } from '../contexts/CVContext';
import { useToast } from '../contexts/ToastContext';
import { useSessionState } from '../hooks/useSessionState';
import { CV_ACCEPTED_EXTENSIONS, CV_ACCEPTED_TYPES } from '../config/constants';
import { getCVLabel } from '../utils/cv';

const { FiEdit, FiPlus, FiTrash2, FiArrowLeft, FiArrowRight, FiFileText, FiInfo } = FiIcons;

const STEPS = ['CV à mettre à jour', 'Vos modifications', 'Vérification'];

const MODIFICATION_TYPES = [
  { value: 'add', label: 'Ajouter', badge: 'bg-green-100 text-green-800' },
  { value: 'update', label: 'Modifier', badge: 'bg-blue-100 text-blue-800' },
  { value: 'remove', label: 'Supprimer', badge: 'bg-red-100 text-red-800' },
];

/**
 * Mettre à jour un CV.
 *
 * Ce que corrige cette réécriture :
 *
 *  1. ÉTAPE EN DOUBLE (le même défaut que sur la page « Adapter »).
 *     `handleFileUpload` faisait `setStep(2)` immédiatement, alors que l'étape 1
 *     contenait aussi un bouton « Continuer » affiché une fois le fichier
 *     déposé. Ce bouton était donc du code mort au premier passage, et
 *     réapparaissait si l'on revenait en arrière. Surtout, l'utilisateur était
 *     propulsé à l'étape suivante sans avoir pu vérifier le fichier déposé — ni
 *     le remplacer s'il s'était trompé.
 *
 *  2. IMPASSE À LA FIN DU PARCOURS. « Générer le CV mis à jour » attendait trois
 *     secondes puis redirigeait vers `/payment` — sans jamais créer le moindre
 *     CV. La page de paiement, ne trouvant aucune donnée, affichait « Aucun CV à
 *     afficher » avec un bouton de paiement désactivé. Le parcours entier ne
 *     produisait rien.
 *
 *  3. Les modifications vides passaient la validation.
 */
const UpdateCV = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { cvs, getCV, duplicateCV, updateCV, createCV } = useCV();

  const [state, setState, resetState] = useSessionState('update-cv', {
    step: 0,
    source: 'library',
    selectedCVId: null,
    instructions: '',
    modifications: [],
  });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { step, source, selectedCVId, instructions, modifications } = state;
  const patch = useCallback((changes) => setState((current) => ({ ...current, ...changes })), [setState]);

  const selectedCV = useMemo(() => getCV(selectedCVId), [getCV, selectedCVId]);

  useEffect(() => {
    if (!selectedCVId && cvs.length > 0) patch({ selectedCVId: cvs[0].id });
  }, [cvs, selectedCVId, patch]);

  const sourceReady = source === 'library' ? Boolean(selectedCV) : Boolean(file);

  // Une ligne sans description ne compte pas : elle serait ignorée plus loin.
  const filledModifications = modifications.filter((mod) => mod.description.trim());
  const instructionsReady = Boolean(instructions.trim()) || filledModifications.length > 0;

  const addModification = () => patch({ modifications: [...modifications, { type: 'add', description: '' }] });

  const updateModification = (index, field, value) =>
    patch({
      modifications: modifications.map((mod, i) => (i === index ? { ...mod, [field]: value } : mod)),
    });

  const removeModification = (index) =>
    patch({ modifications: modifications.filter((_, i) => i !== index) });

  const handleApply = () => {
    setSubmitting(true);

    try {
      const requestedChanges = {
        instructions: instructions.trim(),
        items: filledModifications,
        requestedAt: new Date().toISOString(),
      };

      let target;
      if (source === 'library' && selectedCV) {
        // Nouvelle version : le CV d'origine — éventuellement déjà payé — reste
        // intact tant que l'utilisateur n'a pas validé sa mise à jour.
        target = duplicateCV(selectedCV.id);
        updateCV(target.id, {
          label: `${getCVLabel(selectedCV)} — mise à jour`,
          requestedChanges,
          updatedFrom: selectedCV.id,
        });
      } else {
        target = createCV(
          {},
          {
            label: file ? `CV importé — ${file.name}` : 'Nouveau CV',
            sourceFileName: file?.name ?? null,
            requestedChanges,
          }
        );
      }

      toast.success('Votre nouvelle version est prête à être complétée.');
      resetState();
      navigate(`/create-cv?edit=${target.id}`);
    } catch (error) {
      console.error('[update-cv] Mise à jour impossible', error);
      toast.error("La mise à jour a échoué. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <motion.header initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center">
          <h1 className="mb-3 text-4xl font-bold text-gray-900">Mettre à jour votre CV</h1>
          <p className="mx-auto max-w-2xl text-xl text-gray-600">
            Repartez d'une version existante, listez vos changements, et obtenez une nouvelle version prête à publier.
          </p>
        </motion.header>

        <StepProgress
          steps={STEPS}
          current={step}
          maxReached={step}
          onStepClick={(index) => index < step && patch({ step: index })}
        />

        {step > 0 && (
          <div className="mb-4 text-right">
            <button
              type="button"
              onClick={() => {
                resetState();
                setFile(null);
              }}
              className="text-sm text-gray-600 underline underline-offset-2 hover:text-blue-600"
            >
              Recommencer
            </button>
          </div>
        )}

        {/* ÉTAPE 1 — Source */}
        {step === 0 && (
          <motion.section initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="rounded-2xl bg-white p-8 shadow-xl">
            <h2 className="mb-1 text-2xl font-bold text-gray-900">Quel CV souhaitez-vous mettre à jour ?</h2>
            <p className="mb-6 text-gray-600">Vous pourrez vérifier votre choix avant de passer à la suite.</p>

            <div className="mb-6 inline-flex rounded-lg bg-gray-100 p-1" role="tablist">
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
              <CVSelector cvs={cvs} selectedId={selectedCVId} onSelect={(id) => patch({ selectedCVId: id })} />
            ) : (
              <>
                <FileDropzone
                  file={file}
                  onFile={setFile}
                  onClear={() => setFile(null)}
                  label="Glissez-déposez votre CV actuel"
                  acceptedTypes={CV_ACCEPTED_TYPES}
                  acceptedExtensions={CV_ACCEPTED_EXTENSIONS}
                  icon={FiFileText}
                />
                <p className="mt-3 flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                  <SafeIcon icon={FiInfo} className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  <span>
                    La reprise automatique du contenu d'un PDF n'est pas encore disponible : vos modifications seront
                    listées dans l'éditeur, où vous saisirez votre CV une bonne fois pour toutes.
                  </span>
                </p>
              </>
            )}

            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={() => patch({ step: 1 })}
                disabled={!sourceReady}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Continuer
                <SafeIcon icon={FiArrowRight} className="h-4 w-4" />
              </button>
            </div>
          </motion.section>
        )}

        {/* ÉTAPE 2 — Modifications */}
        {step === 1 && (
          <motion.section initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="rounded-2xl bg-white p-8 shadow-xl">
            <h2 className="mb-6 text-2xl font-bold text-gray-900">Quelles modifications souhaitez-vous ?</h2>

            <div className="mb-8">
              <label htmlFor="instructions" className="mb-1.5 block text-sm font-medium text-gray-700">
                Instructions générales
              </label>
              <textarea
                id="instructions"
                value={instructions}
                onChange={(event) => patch({ instructions: event.target.value })}
                rows="4"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ex : « Ajouter mon poste chez ABC depuis janvier », « Retirer les stages de 2015 », « Mettre en avant mes compétences en gestion de projet »…"
              />
            </div>

            <div className="mb-8">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Modifications détaillées</h3>
                <button
                  type="button"
                  onClick={addModification}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
                >
                  <SafeIcon icon={FiPlus} className="h-4 w-4" />
                  Ajouter
                </button>
              </div>

              {modifications.length > 0 ? (
                <ul className="space-y-4">
                  {modifications.map((mod, index) => (
                    <li key={index} className="rounded-lg border border-gray-200 p-4">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <select
                          value={mod.type}
                          onChange={(event) => updateModification(index, 'type', event.target.value)}
                          aria-label={`Type de la modification ${index + 1}`}
                          className="rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {MODIFICATION_TYPES.map((type) => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => removeModification(index)}
                          aria-label={`Supprimer la modification ${index + 1}`}
                          className="rounded p-2 text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                          <SafeIcon icon={FiTrash2} className="h-4 w-4" />
                        </button>
                      </div>
                      <textarea
                        value={mod.description}
                        onChange={(event) => updateModification(index, 'description', event.target.value)}
                        rows="2"
                        aria-label={`Description de la modification ${index + 1}`}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Décrivez cette modification en détail…"
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-lg border-2 border-dashed border-gray-300 py-8 text-center text-gray-500">
                  <p>Aucune modification détaillée</p>
                  <p className="mt-2 text-sm">Les instructions générales ci-dessus suffisent également.</p>
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => patch({ step: 0 })}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-6 py-3 text-gray-700 transition-colors hover:bg-gray-50"
              >
                <SafeIcon icon={FiArrowLeft} className="h-4 w-4" />
                Précédent
              </button>
              <button
                type="button"
                onClick={() => patch({ step: 2 })}
                disabled={!instructionsReady}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Vérifier
                <SafeIcon icon={FiArrowRight} className="h-4 w-4" />
              </button>
            </div>
          </motion.section>
        )}

        {/* ÉTAPE 3 — Vérification */}
        {step === 2 && (
          <motion.section initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="rounded-2xl bg-white p-8 shadow-xl">
            <h2 className="mb-6 text-2xl font-bold text-gray-900">Vérification</h2>

            <div className="mb-8 space-y-6">
              <div className="rounded-lg bg-gray-50 p-4">
                <h3 className="mb-1 font-semibold text-gray-900">CV source</h3>
                <p className="text-gray-700">
                  {source === 'library' ? getCVLabel(selectedCV) : file?.name || 'Fichier importé'}
                </p>
              </div>

              {instructions.trim() && (
                <div className="rounded-lg bg-blue-50 p-4">
                  <h3 className="mb-1 font-semibold text-gray-900">Instructions générales</h3>
                  <p className="whitespace-pre-line text-gray-700">{instructions}</p>
                </div>
              )}

              {filledModifications.length > 0 && (
                <div>
                  <h3 className="mb-3 font-semibold text-gray-900">
                    Modifications détaillées ({filledModifications.length})
                  </h3>
                  <ul className="space-y-3">
                    {filledModifications.map((mod, index) => {
                      const type = MODIFICATION_TYPES.find((item) => item.value === mod.type);
                      return (
                        <li key={index} className="flex items-start gap-3 rounded-lg bg-gray-50 p-3">
                          <span className={`rounded px-2 py-1 text-xs font-medium ${type?.badge}`}>{type?.label}</span>
                          <p className="flex-1 text-gray-700">{mod.description}</p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            <div className="mb-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
              <div className="flex items-start gap-3">
                <SafeIcon icon={FiEdit} className="mt-0.5 h-5 w-5 text-yellow-600" />
                <div>
                  <p className="font-medium text-yellow-800">Étape suivante</p>
                  <p className="text-sm text-yellow-700">
                    Nous créons une nouvelle version de votre CV et ouvrons l'éditeur avec votre liste de modifications
                    sous les yeux. Votre CV d'origine reste inchangé.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => patch({ step: 1 })}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-6 py-3 text-gray-700 transition-colors hover:bg-gray-50"
              >
                <SafeIcon icon={FiArrowLeft} className="h-4 w-4" />
                Modifier
              </button>
              <button
                type="button"
                onClick={handleApply}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 font-semibold text-white transition-all hover:from-blue-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Préparation…
                  </>
                ) : (
                  <>
                    <SafeIcon icon={FiEdit} className="h-5 w-5" />
                    Créer la nouvelle version
                  </>
                )}
              </button>
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
};

export default UpdateCV;
