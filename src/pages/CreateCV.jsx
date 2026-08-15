import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import Field from '../components/ui/Field';
import StepProgress from '../components/ui/StepProgress';
import { useCV } from '../contexts/CVContext';
import { useToast } from '../contexts/ToastContext';
import { createEmptyCV, normalizeCV, validateStep, getCompleteness } from '../utils/cv';
import { readImageAsResizedDataURL, validateFile } from '../utils/files';
import { MAX_PHOTO_SIZE, MAX_PHOTO_SIZE_MB, TEMPLATES } from '../config/constants';

const {
  FiUser, FiBriefcase, FiBook, FiCode, FiPlus, FiTrash2, FiSave, FiHeart, FiCamera,
  FiLayout, FiArrowLeft, FiArrowRight, FiCheckSquare, FiX,
} = FiIcons;

const STEPS = [
  { title: 'Modèle', icon: FiLayout },
  { title: 'Informations', icon: FiUser },
  { title: 'Expériences', icon: FiBriefcase },
  { title: 'Formation', icon: FiBook },
  { title: 'Compétences', icon: FiCode },
  { title: 'Loisirs', icon: FiHeart },
];

const NEW_ITEMS = {
  experience: { company: '', position: '', startDate: '', endDate: '', description: '' },
  education: { institution: '', degree: '', startDate: '', endDate: '' },
  skills: { name: '', level: 3 },
  languages: { name: '', level: 'Courant' },
};

/**
 * Assistant de création / édition de CV.
 *
 * Corrections principales :
 *  - AUCUNE VALIDATION : on pouvait traverser les six étapes sans rien saisir et
 *    « générer » un CV entièrement vide, puis arriver au paiement avec ça ;
 *  - PERTE DE SAISIE : le formulaire n'existait qu'en mémoire. Un rafraîchissement,
 *    un onglet fermé, une session expirée, et vingt minutes de saisie
 *    disparaissaient. Un brouillon est désormais enregistré en continu ;
 *  - PHOTO : aucune vérification de format ni de poids, et l'image était stockée
 *    en base64 pleine résolution — de quoi dépasser le quota de stockage et
 *    empêcher l'enregistrement du CV ;
 *  - ÉDITION IMPOSSIBLE : le tableau de bord n'offrait aucun moyen de rouvrir un
 *    CV existant, chaque enregistrement créait un doublon.
 */
const CreateCV = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const { getCV, createCV, updateCV, draft, saveDraft, clearDraft, hydrated } = useCV();

  const editId = searchParams.get('edit');
  const returnTo = searchParams.get('returnTo');

  const [formData, setFormData] = useState(createEmptyCV);
  const [currentStep, setCurrentStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [draftPrompt, setDraftPrompt] = useState(false);
  const [showChanges, setShowChanges] = useState(true);
  const loadedFor = useRef(null);

  const editedCV = editId ? getCV(editId) : null;
  const requestedChanges = editedCV?.requestedChanges ?? null;

  // Chargement initial : CV existant, sinon brouillon éventuel.
  useEffect(() => {
    if (!hydrated || loadedFor.current === (editId || 'new')) return;

    if (editId) {
      const cv = getCV(editId);
      if (cv) {
        setFormData(normalizeCV(cv));
        loadedFor.current = editId;
      } else {
        toast.error("Ce CV est introuvable. Vous repartez d'un nouveau document.");
        navigate('/create-cv', { replace: true });
      }
      return;
    }

    loadedFor.current = 'new';
    if (draft && getCompleteness(draft) > 0) {
      setDraftPrompt(true);
    }
  }, [hydrated, editId, getCV, draft, navigate, toast]);

  // Sauvegarde du brouillon (création uniquement), avec anti-rebond.
  useEffect(() => {
    if (editId || !hydrated || loadedFor.current !== 'new') return undefined;
    const timer = setTimeout(() => saveDraft(formData), 600);
    return () => clearTimeout(timer);
  }, [formData, editId, hydrated, saveDraft]);

  const setPersonal = (field, value) =>
    setFormData((prev) => ({ ...prev, personalInfo: { ...prev.personalInfo, [field]: value } }));

  const setListItem = (section, index, field, value) =>
    setFormData((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));

  const addItem = (section) =>
    setFormData((prev) => ({ ...prev, [section]: [...prev[section], { ...NEW_ITEMS[section] }] }));

  const removeItem = (section, index) =>
    setFormData((prev) => ({ ...prev, [section]: prev[section].filter((_, i) => i !== index) }));

  const handlePhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const check = validateFile(file, {
      acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'],
      acceptedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
      maxSize: MAX_PHOTO_SIZE,
    });
    if (!check.ok) {
      toast.error(check.error.replace(/Maximum : \d+ Mo\./, `Maximum : ${MAX_PHOTO_SIZE_MB} Mo.`));
      return;
    }

    try {
      const dataUrl = await readImageAsResizedDataURL(file);
      setPersonal('photo', dataUrl);
      toast.success('Photo ajoutée.');
    } catch (error) {
      console.error('[create-cv] Photo illisible', error);
      toast.error("Cette image n'a pas pu être chargée.");
    }
  };

  const goToStep = useCallback(
    (target) => {
      setCurrentStep(target);
      setMaxStep((max) => Math.max(max, target));
      setErrors({});
    },
    []
  );

  const handleNext = () => {
    const stepErrors = validateStep(currentStep, formData);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      toast.error('Certains champs doivent être corrigés avant de continuer.');
      return;
    }

    if (currentStep < STEPS.length - 1) {
      goToStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    // Contrôle global : l'ancienne version laissait passer un CV vide.
    const blocking = validateStep(1, formData);
    if (Object.keys(blocking).length > 0) {
      setErrors(blocking);
      goToStep(1);
      toast.error('Complétez vos informations personnelles pour générer le CV.');
      return;
    }

    setSaving(true);
    try {
      let cvId = editId;
      if (editId && editedCV) {
        updateCV(editId, formData);
        toast.success('CV mis à jour.');
      } else {
        cvId = createCV(formData).id;
        clearDraft();
        toast.success('CV enregistré.');
      }

      navigate(returnTo || `/preview-cv/${cvId}`);
    } catch (error) {
      console.error('[create-cv] Enregistrement impossible', error);
      toast.error("Le CV n'a pas pu être enregistré. Veuillez réessayer.");
    } finally {
      setSaving(false);
    }
  };

  const completeness = useMemo(() => getCompleteness(formData), [formData]);

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div>
            <h3 className="mb-4 text-xl font-semibold text-gray-900">Choisissez un design</h3>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {TEMPLATES.map((template) => {
                const selected = formData.template === template.id;
                return (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, template: template.id }))}
                    aria-pressed={selected}
                    className={`overflow-hidden rounded-lg border-4 text-left transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                      selected ? 'border-blue-600 ring-2 ring-blue-300' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex h-36 items-center justify-center bg-gray-100 p-4">
                      {template.id === 'modern' && (
                        <div className="flex h-full w-full gap-1">
                          <div className="w-1/3 rounded bg-gray-300" />
                          <div className="flex-1 space-y-1">
                            <div className="h-6 rounded bg-blue-700" />
                            <div className="h-2 rounded bg-gray-300" />
                            <div className="h-2 w-4/5 rounded bg-gray-300" />
                            <div className="h-2 w-3/5 rounded bg-gray-300" />
                          </div>
                        </div>
                      )}
                      {template.id === 'classic' && (
                        <div className="h-full w-full space-y-1 rounded border border-gray-300 bg-white p-2">
                          <div className="mx-auto h-3 w-1/2 rounded bg-gray-400" />
                          <div className="h-1.5 rounded bg-gray-200" />
                          <div className="h-1.5 w-4/5 rounded bg-gray-200" />
                          <div className="h-1.5 w-3/5 rounded bg-gray-200" />
                        </div>
                      )}
                      {template.id === 'creative' && (
                        <div className="flex h-full w-full items-center gap-2 rounded bg-gradient-to-br from-purple-100 to-indigo-100 p-2">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500" />
                          <div className="flex-1 space-y-1">
                            <div className="h-2 rounded bg-purple-300" />
                            <div className="h-2 w-3/4 rounded bg-purple-200" />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="bg-white p-3">
                      <p className="font-medium text-gray-900">{template.name}</p>
                      <p className="mt-1 text-xs text-gray-600">{template.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-gray-100">
                {formData.personalInfo.photo ? (
                  <img src={formData.personalInfo.photo} alt="Aperçu de votre photo" className="h-full w-full object-cover" />
                ) : (
                  <SafeIcon icon={FiCamera} className="h-8 w-8 text-gray-400" />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50 focus-within:ring-2 focus-within:ring-blue-500">
                  {formData.personalInfo.photo ? 'Changer de photo' : 'Ajouter une photo'}
                  <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={handlePhoto} />
                </label>
                {formData.personalInfo.photo && (
                  <button
                    type="button"
                    onClick={() => setPersonal('photo', null)}
                    className="text-sm text-red-600 underline underline-offset-2 hover:text-red-700"
                  >
                    Retirer
                  </button>
                )}
                <p className="w-full text-xs text-gray-500">JPG, PNG ou WEBP — {MAX_PHOTO_SIZE_MB} Mo maximum.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Field label="Prénom" required error={errors.firstName}>
                {(props) => (
                  <input
                    {...props}
                    type="text"
                    value={formData.personalInfo.firstName}
                    onChange={(e) => setPersonal('firstName', e.target.value)}
                    autoComplete="given-name"
                  />
                )}
              </Field>
              <Field label="Nom" required error={errors.lastName}>
                {(props) => (
                  <input
                    {...props}
                    type="text"
                    value={formData.personalInfo.lastName}
                    onChange={(e) => setPersonal('lastName', e.target.value)}
                    autoComplete="family-name"
                  />
                )}
              </Field>
            </div>

            <Field label="Titre professionnel" required error={errors.title} hint="Ex : Développeur Web, Comptable, Chargé de clientèle">
              {(props) => (
                <input
                  {...props}
                  type="text"
                  value={formData.personalInfo.title}
                  onChange={(e) => setPersonal('title', e.target.value)}
                />
              )}
            </Field>

            <Field
              label="Résumé professionnel"
              hint="3 à 5 lignes : votre métier, vos années d'expérience, votre valeur ajoutée."
            >
              {(props) => (
                <textarea
                  {...props}
                  rows="4"
                  value={formData.summary}
                  onChange={(e) => setFormData((prev) => ({ ...prev, summary: e.target.value }))}
                />
              )}
            </Field>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Field label="Email" required error={errors.email}>
                {(props) => (
                  <input
                    {...props}
                    type="email"
                    value={formData.personalInfo.email}
                    onChange={(e) => setPersonal('email', e.target.value)}
                    autoComplete="email"
                  />
                )}
              </Field>
              <Field label="Téléphone" error={errors.phone}>
                {(props) => (
                  <input
                    {...props}
                    type="tel"
                    value={formData.personalInfo.phone}
                    onChange={(e) => setPersonal('phone', e.target.value)}
                    autoComplete="tel"
                  />
                )}
              </Field>
            </div>

            <Field label="Adresse">
              {(props) => (
                <input
                  {...props}
                  type="text"
                  value={formData.personalInfo.address}
                  onChange={(e) => setPersonal('address', e.target.value)}
                  autoComplete="street-address"
                />
              )}
            </Field>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">De la plus récente à la plus ancienne.</p>
              <button
                type="button"
                onClick={() => addItem('experience')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
              >
                <SafeIcon icon={FiPlus} className="h-4 w-4" />
                Ajouter
              </button>
            </div>

            {formData.experience.length === 0 && (
              <p className="rounded-lg border-2 border-dashed border-gray-300 py-8 text-center text-gray-500">
                Aucune expérience ajoutée.
              </p>
            )}

            {formData.experience.map((exp, index) => (
              <div key={index} className="space-y-3 rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-gray-900">Expérience {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeItem('experience', index)}
                    aria-label={`Supprimer l'expérience ${index + 1}`}
                    className="rounded p-2 text-red-600 transition-colors hover:bg-red-50"
                  >
                    <SafeIcon icon={FiTrash2} className="h-4 w-4" />
                  </button>
                </div>
                <Field label="Poste occupé" required error={errors[`experience.${index}.position`]}>
                  {(props) => (
                    <input {...props} type="text" value={exp.position} onChange={(e) => setListItem('experience', index, 'position', e.target.value)} />
                  )}
                </Field>
                <Field label="Entreprise" required error={errors[`experience.${index}.company`]}>
                  {(props) => (
                    <input {...props} type="text" value={exp.company} onChange={(e) => setListItem('experience', index, 'company', e.target.value)} />
                  )}
                </Field>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Date de début">
                    {(props) => (
                      <input {...props} type="text" placeholder="Ex : 01/2020" value={exp.startDate} onChange={(e) => setListItem('experience', index, 'startDate', e.target.value)} />
                    )}
                  </Field>
                  <Field label="Date de fin">
                    {(props) => (
                      <input {...props} type="text" placeholder="Ex : Aujourd'hui" value={exp.endDate} onChange={(e) => setListItem('experience', index, 'endDate', e.target.value)} />
                    )}
                  </Field>
                </div>
                <Field label="Missions et réalisations" hint="Chiffrez vos résultats : « +30 % de ventes », « équipe de 5 personnes ».">
                  {(props) => (
                    <textarea {...props} rows="3" value={exp.description} onChange={(e) => setListItem('experience', index, 'description', e.target.value)} />
                  )}
                </Field>
              </div>
            ))}
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">Diplômes et formations certifiantes.</p>
              <button
                type="button"
                onClick={() => addItem('education')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
              >
                <SafeIcon icon={FiPlus} className="h-4 w-4" />
                Ajouter
              </button>
            </div>

            {formData.education.length === 0 && (
              <p className="rounded-lg border-2 border-dashed border-gray-300 py-8 text-center text-gray-500">
                Aucune formation ajoutée.
              </p>
            )}

            {formData.education.map((edu, index) => (
              <div key={index} className="space-y-3 rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-gray-900">Formation {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeItem('education', index)}
                    aria-label={`Supprimer la formation ${index + 1}`}
                    className="rounded p-2 text-red-600 transition-colors hover:bg-red-50"
                  >
                    <SafeIcon icon={FiTrash2} className="h-4 w-4" />
                  </button>
                </div>
                <Field label="Diplôme" required error={errors[`education.${index}.degree`]}>
                  {(props) => (
                    <input {...props} type="text" value={edu.degree} onChange={(e) => setListItem('education', index, 'degree', e.target.value)} />
                  )}
                </Field>
                <Field label="Établissement" required error={errors[`education.${index}.institution`]}>
                  {(props) => (
                    <input {...props} type="text" value={edu.institution} onChange={(e) => setListItem('education', index, 'institution', e.target.value)} />
                  )}
                </Field>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Date de début">
                    {(props) => (
                      <input {...props} type="text" placeholder="Ex : 2018" value={edu.startDate} onChange={(e) => setListItem('education', index, 'startDate', e.target.value)} />
                    )}
                  </Field>
                  <Field label="Date de fin">
                    {(props) => (
                      <input {...props} type="text" placeholder="Ex : 2021" value={edu.endDate} onChange={(e) => setListItem('education', index, 'endDate', e.target.value)} />
                    )}
                  </Field>
                </div>
              </div>
            ))}
          </div>
        );

      case 4:
        return (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Compétences</h3>
                <button
                  type="button"
                  onClick={() => addItem('skills')}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white transition-colors hover:bg-blue-700"
                >
                  <SafeIcon icon={FiPlus} className="h-4 w-4" />
                  Ajouter
                </button>
              </div>
              {formData.skills.length === 0 && <p className="text-sm text-gray-500">Ajoutez au moins 3 compétences clés.</p>}
              {formData.skills.map((skill, index) => (
                <div key={index} className="rounded-lg border border-gray-200 p-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={skill.name}
                      onChange={(e) => setListItem('skills', index, 'name', e.target.value)}
                      placeholder="Ex : Gestion de projet"
                      aria-label={`Compétence ${index + 1}`}
                      className={`flex-grow rounded border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors[`skills.${index}.name`] ? 'border-red-400' : 'border-gray-300'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => removeItem('skills', index)}
                      aria-label={`Supprimer la compétence ${index + 1}`}
                      className="rounded p-2 text-red-600 hover:bg-red-50"
                    >
                      <SafeIcon icon={FiTrash2} className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <label className="text-xs text-gray-600" htmlFor={`skill-level-${index}`}>
                      Niveau
                    </label>
                    <input
                      id={`skill-level-${index}`}
                      type="range"
                      min="1"
                      max="5"
                      value={skill.level}
                      onChange={(e) => setListItem('skills', index, 'level', Number(e.target.value))}
                      className="flex-1"
                    />
                    <span className="w-8 text-sm font-medium text-gray-700">{skill.level}/5</span>
                  </div>
                  {errors[`skills.${index}.name`] && (
                    <p role="alert" className="mt-1 text-sm text-red-600">
                      {errors[`skills.${index}.name`]}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Langues</h3>
                <button
                  type="button"
                  onClick={() => addItem('languages')}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white transition-colors hover:bg-blue-700"
                >
                  <SafeIcon icon={FiPlus} className="h-4 w-4" />
                  Ajouter
                </button>
              </div>
              {formData.languages.map((lang, index) => (
                <div key={index}>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={lang.name}
                      onChange={(e) => setListItem('languages', index, 'name', e.target.value)}
                      placeholder="Ex : Anglais"
                      aria-label={`Langue ${index + 1}`}
                      className={`flex-grow rounded border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors[`languages.${index}.name`] ? 'border-red-400' : 'border-gray-300'
                      }`}
                    />
                    <select
                      value={lang.level}
                      onChange={(e) => setListItem('languages', index, 'level', e.target.value)}
                      aria-label={`Niveau de la langue ${index + 1}`}
                      className="rounded border border-gray-300 px-2 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option>Natif</option>
                      <option>Courant</option>
                      <option>Intermédiaire</option>
                      <option>Débutant</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => removeItem('languages', index)}
                      aria-label={`Supprimer la langue ${index + 1}`}
                      className="rounded p-2 text-red-600 hover:bg-red-50"
                    >
                      <SafeIcon icon={FiTrash2} className="h-4 w-4" />
                    </button>
                  </div>
                  {errors[`languages.${index}.name`] && (
                    <p role="alert" className="mt-1 text-sm text-red-600">
                      {errors[`languages.${index}.name`]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <Field label="Centres d'intérêt" hint="Facultatif — séparez par des virgules.">
              {(props) => (
                <input
                  {...props}
                  type="text"
                  value={formData.personalInfo.hobbies}
                  onChange={(e) => setPersonal('hobbies', e.target.value)}
                  placeholder="Ex : Football, lecture, bénévolat"
                />
              )}
            </Field>

            <div className="rounded-lg bg-blue-50 p-5">
              <h3 className="mb-2 font-semibold text-blue-900">Récapitulatif</h3>
              <ul className="space-y-1 text-sm text-blue-800">
                <li>{formData.experience.length} expérience(s)</li>
                <li>{formData.education.length} formation(s)</li>
                <li>{formData.skills.length} compétence(s)</li>
                <li>{formData.languages.length} langue(s)</li>
              </ul>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-sm font-medium text-blue-900">
                  <span>Complétude du CV</span>
                  <span>{completeness} %</span>
                </div>
                <div className="h-2 w-full rounded-full bg-blue-200">
                  <div className="h-2 rounded-full bg-blue-600 transition-all" style={{ width: `${completeness}%` }} />
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          {editId ? 'Modifier votre CV' : 'Créer votre CV'}
        </h1>
        <p className="mb-8 text-gray-600">
          {editId
            ? 'Vos changements remplacent la version existante.'
            : 'Votre saisie est enregistrée automatiquement : vous pouvez fermer la page et revenir plus tard.'}
        </p>

        {/* Reprise du brouillon */}
        {draftPrompt && (
          <div className="mb-6 flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-blue-900">Un CV commencé précédemment a été retrouvé. Voulez-vous le reprendre ?</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setFormData(normalizeCV(draft));
                  setDraftPrompt(false);
                  toast.success('Brouillon restauré.');
                }}
                className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
              >
                Reprendre
              </button>
              <button
                type="button"
                onClick={() => {
                  clearDraft();
                  setDraftPrompt(false);
                }}
                className="rounded-lg border border-blue-300 px-4 py-2 font-medium text-blue-700 hover:bg-blue-100"
              >
                Repartir de zéro
              </button>
            </div>
          </div>
        )}

        {/* Modifications demandées depuis « Mettre à jour » */}
        {requestedChanges && showChanges && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <div className="mb-3 flex items-start justify-between gap-4">
              <h2 className="flex items-center gap-2 font-semibold text-amber-900">
                <SafeIcon icon={FiCheckSquare} className="h-5 w-5" />
                Modifications à appliquer
              </h2>
              <button
                type="button"
                onClick={() => setShowChanges(false)}
                aria-label="Masquer la liste des modifications"
                className="rounded p-1 text-amber-700 hover:bg-amber-100"
              >
                <SafeIcon icon={FiX} className="h-4 w-4" />
              </button>
            </div>
            {requestedChanges.instructions && (
              <p className="mb-3 whitespace-pre-line text-sm text-amber-900">{requestedChanges.instructions}</p>
            )}
            {requestedChanges.items?.length > 0 && (
              <ul className="space-y-1 text-sm text-amber-900">
                {requestedChanges.items.map((item, index) => (
                  <li key={index}>• {item.description}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <StepProgress steps={STEPS} current={currentStep} maxReached={maxStep} onStepClick={goToStep} />

        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl bg-white p-6 shadow-xl sm:p-8"
        >
          <h2 className="mb-6 text-2xl font-bold text-gray-900">{STEPS[currentStep].title}</h2>
          {renderStep()}
        </motion.div>

        <div className="mt-8 flex justify-between">
          <button
            type="button"
            onClick={() => goToStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-6 py-3 text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <SafeIcon icon={FiArrowLeft} className="h-4 w-4" />
            Précédent
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Enregistrement…
              </>
            ) : currentStep === STEPS.length - 1 ? (
              <>
                <SafeIcon icon={FiSave} className="h-4 w-4" />
                {editId ? 'Enregistrer les modifications' : 'Prévisualiser mon CV'}
              </>
            ) : (
              <>
                Suivant
                <SafeIcon icon={FiArrowRight} className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateCV;
