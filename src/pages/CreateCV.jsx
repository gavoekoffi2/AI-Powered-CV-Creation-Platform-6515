import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import { useCV } from '../contexts/CVContext';
import { useAuth } from '../contexts/AuthContext';

const {
  FiUser, FiBriefcase, FiBook, FiCode, FiPlus, FiTrash2,
  FiSave, FiHeart, FiCamera, FiLayout
} = FiIcons;

const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2 MB
// Explicit allowlist: `image/*` would also let through SVG, which can carry
// scripts, and exotic formats the CV templates cannot render.
const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const emptyForm = () => ({
  personalInfo: {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    title: '',
    field: '',
    photo: null,
    hobbies: ''
  },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  languages: [],
  template: 'modern'
});

/** Merges a stored CV over the empty shape so every field stays defined. */
const withDefaults = (cv) => {
  const base = emptyForm();
  if (!cv) return base;
  return {
    ...base,
    ...cv,
    personalInfo: { ...base.personalInfo, ...(cv.personalInfo || {}) },
    experience: Array.isArray(cv.experience) ? cv.experience : [],
    education: Array.isArray(cv.education) ? cv.education : [],
    skills: Array.isArray(cv.skills) ? cv.skills : [],
    languages: Array.isArray(cv.languages) ? cv.languages : [],
    template: cv.template || base.template
  };
};

const CreateCV = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const { generateCV, cvData } = useCV();
  const [searchParams] = useSearchParams();
  const startBlank = searchParams.get('new') === '1';
  // Coming back from the preview (or from the update flow) keeps the work in
  // progress; "Nouveau CV" starts from a blank form.
  const [formData, setFormData] = useState(() => (startBlank ? emptyForm() : withDefaults(cvData)));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { user } = useAuth();
  const navigate = useNavigate();

  // Landing on ?new=1 from a page that is already the editor does not remount
  // the component, so the form has to be reset explicitly.
  useEffect(() => {
    if (startBlank) {
      setFormData(emptyForm());
      setCurrentStep(0);
      setError('');
    }
  }, [startBlank]);

  const steps = [
    { title: 'Choisir un modèle', icon: FiLayout },
    { title: 'Informations personnelles', icon: FiUser },
    { title: 'Expériences', icon: FiBriefcase },
    { title: 'Formation', icon: FiBook },
    { title: 'Compétences & Langues', icon: FiCode },
    { title: 'Loisirs', icon: FiHeart }
  ];

  const handleInputChange = (section, field, value, index = null) => {
    if (index !== null) {
      setFormData(prev => ({
        ...prev,
        [section]: prev[section].map((item, i) => 
          i === index ? { ...item, [field]: value } : item
        )
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [section]: { ...prev[section], [field]: value }
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setError('La photo doit être une image JPEG, PNG ou WebP.');
      return;
    }
    if (file.size > MAX_PHOTO_SIZE) {
      setError('La photo ne doit pas dépasser 2 Mo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setError('');
      handleInputChange('personalInfo', 'photo', event.target.result);
    };
    reader.onerror = () => setError("Impossible de lire l'image sélectionnée.");
    reader.readAsDataURL(file);
  };

  const addItem = (section) => {
    const newItem = {
      experience: { company: '', position: '', startDate: '', endDate: '', description: '' },
      education: { institution: '', degree: '', startDate: '', endDate: '' },
      skills: { name: '', level: 5 },
      languages: { name: '', level: 'Natif' },
    }[section];
    setFormData(prev => ({ ...prev, [section]: [...prev[section], newItem] }));
  };

  const removeItem = (section, index) => {
    setFormData(prev => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index)
    }));
  };

  /** Returns an error message for the current step, or '' when it is valid. */
  const validateStep = (step) => {
    const { firstName, lastName, title, email } = formData.personalInfo;

    if (step === 1) {
      if (!firstName.trim() || !lastName.trim()) {
        return 'Le prénom et le nom sont requis.';
      }
      if (!title.trim()) {
        return 'Le titre professionnel est requis.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return 'Une adresse email valide est requise.';
      }
    }

    if (step === 2 && formData.experience.some(exp => !exp.position.trim() || !exp.company.trim())) {
      return 'Chaque expérience doit indiquer un poste et une entreprise.';
    }

    if (step === 3 && formData.education.some(edu => !edu.degree.trim() || !edu.institution.trim())) {
      return 'Chaque formation doit indiquer un diplôme et un établissement.';
    }

    if (step === 4) {
      if (formData.skills.some(skill => !skill.name.trim())) {
        return 'Chaque compétence doit avoir un nom.';
      }
      if (formData.languages.some(lang => !lang.name.trim())) {
        return 'Chaque langue doit avoir un nom.';
      }
    }

    return '';
  };

  const handleSubmit = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }

    // The last step is reachable directly, so re-check every step before saving.
    for (let step = 0; step < steps.length; step += 1) {
      const stepError = validateStep(step);
      if (stepError) {
        setCurrentStep(step);
        setError(stepError);
        return;
      }
    }

    setLoading(true);
    setError('');
    try {
      await generateCV(formData);
      navigate('/preview-cv');
    } catch (err) {
      setError(err.message || 'Erreur lors de la génération du CV.');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    const stepError = validateStep(currentStep);
    if (stepError) {
      setError(stepError);
      return;
    }
    setError('');

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setError('');
      setCurrentStep(currentStep - 1);
    }
  };
  
  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Template Selection
        return (
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Choisissez un design pour votre CV</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div 
                className={`border-4 rounded-lg overflow-hidden cursor-pointer transition-all ${formData.template === 'modern' ? 'border-blue-600 ring-2 ring-blue-400' : 'border-gray-200'}`}
                onClick={() => setFormData(prev => ({...prev, template: 'modern'}))}
              >
                <div className="bg-gray-100 h-40 flex items-center justify-center">
                  <div className="w-3/4 h-32 bg-gradient-to-r from-blue-500 to-indigo-500 rounded transform -rotate-6"></div>
                </div>
                <p className="text-center font-medium p-2 bg-white">Moderne</p>
              </div>
              <div 
                className={`border-4 rounded-lg overflow-hidden cursor-pointer transition-all ${formData.template === 'classic' ? 'border-blue-600 ring-2 ring-blue-400' : 'border-gray-200'}`}
                onClick={() => setFormData(prev => ({...prev, template: 'classic'}))}
              >
                <div className="bg-gray-100 h-40 flex items-center justify-center">
                  <div className="w-3/4 h-32 bg-white border border-gray-300 rounded"></div>
                </div>
                <p className="text-center font-medium p-2 bg-white">Classique</p>
              </div>
              <div 
                className={`border-4 rounded-lg overflow-hidden cursor-pointer transition-all ${formData.template === 'creative' ? 'border-blue-600 ring-2 ring-blue-400' : 'border-gray-200'}`}
                onClick={() => setFormData(prev => ({...prev, template: 'creative'}))}
              >
                <div className="bg-gradient-to-r from-purple-100 to-indigo-100 h-40 flex items-center justify-center">
                  <div className="w-3/4 h-32 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full"></div>
                </div>
                <p className="text-center font-medium p-2 bg-white">Créatif</p>
              </div>
            </div>
          </div>
        );
      case 1: // Personal Info
        return (
          <div className="space-y-6">
            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                {formData.personalInfo.photo ? (
                  <img src={formData.personalInfo.photo} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <SafeIcon icon={FiCamera} className="w-8 h-8 text-gray-400" />
                )}
              </div>
              <label className="cursor-pointer bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50">
                Changer de photo
                <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input type="text" aria-label="Prénom" value={formData.personalInfo.firstName} onChange={(e) => handleInputChange('personalInfo', 'firstName', e.target.value)} placeholder="Prénom *" className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
              <input type="text" aria-label="Nom" value={formData.personalInfo.lastName} onChange={(e) => handleInputChange('personalInfo', 'lastName', e.target.value)} placeholder="Nom *" className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
            </div>
            <input type="text" aria-label="Titre professionnel" value={formData.personalInfo.title} onChange={(e) => handleInputChange('personalInfo', 'title', e.target.value)} placeholder="Titre (ex: Développeur Web) *" className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
            <textarea value={formData.summary} onChange={(e) => setFormData(prev => ({...prev, summary: e.target.value}))} placeholder="Résumé de votre profil..." rows="4" className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
            <input type="email" aria-label="Email" value={formData.personalInfo.email} onChange={(e) => handleInputChange('personalInfo', 'email', e.target.value)} placeholder="Email *" className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
            <input type="tel" value={formData.personalInfo.phone} onChange={(e) => handleInputChange('personalInfo', 'phone', e.target.value)} placeholder="Téléphone" className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
            <input type="text" value={formData.personalInfo.address} onChange={(e) => handleInputChange('personalInfo', 'address', e.target.value)} placeholder="Adresse" className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
          </div>
        );
      case 2: // Experience
        return (
          <div className="space-y-4">
             <button onClick={() => addItem('experience')} className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg"><SafeIcon icon={FiPlus} /><span>Ajouter une expérience</span></button>
            {formData.experience.map((exp, index) => (
              <div key={index} className="border p-4 rounded-lg space-y-3">
                <input type="text" value={exp.position} onChange={(e) => handleInputChange('experience', 'position', e.target.value, index)} placeholder="Poste" className="w-full p-2 border rounded" />
                <input type="text" value={exp.company} onChange={(e) => handleInputChange('experience', 'company', e.target.value, index)} placeholder="Entreprise" className="w-full p-2 border rounded" />
                <div className="flex gap-4">
                    <input type="text" value={exp.startDate} onChange={(e) => handleInputChange('experience', 'startDate', e.target.value, index)} placeholder="Date de début (ex: 2020)" className="w-full p-2 border rounded" />
                    <input type="text" value={exp.endDate} onChange={(e) => handleInputChange('experience', 'endDate', e.target.value, index)} placeholder="Date de fin (ex: 2022)" className="w-full p-2 border rounded" />
                </div>
                <textarea value={exp.description} onChange={(e) => handleInputChange('experience', 'description', e.target.value, index)} placeholder="Description..." className="w-full p-2 border rounded" />
                <button onClick={() => removeItem('experience', index)} className="text-red-500"><SafeIcon icon={FiTrash2} /></button>
              </div>
            ))}
          </div>
        );
      case 3: // Education
        return (
          <div className="space-y-4">
            <button onClick={() => addItem('education')} className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg"><SafeIcon icon={FiPlus} /><span>Ajouter une formation</span></button>
            {formData.education.map((edu, index) => (
              <div key={index} className="border p-4 rounded-lg space-y-3">
                <input type="text" value={edu.degree} onChange={(e) => handleInputChange('education', 'degree', e.target.value, index)} placeholder="Diplôme" className="w-full p-2 border rounded" />
                <input type="text" value={edu.institution} onChange={(e) => handleInputChange('education', 'institution', e.target.value, index)} placeholder="Établissement" className="w-full p-2 border rounded" />
                <div className="flex gap-4">
                    <input type="text" value={edu.startDate} onChange={(e) => handleInputChange('education', 'startDate', e.target.value, index)} placeholder="Date de début (ex: 2018)" className="w-full p-2 border rounded" />
                    <input type="text" value={edu.endDate} onChange={(e) => handleInputChange('education', 'endDate', e.target.value, index)} placeholder="Date de fin (ex: 2020)" className="w-full p-2 border rounded" />
                </div>
                <button onClick={() => removeItem('education', index)} className="text-red-500"><SafeIcon icon={FiTrash2} /></button>
              </div>
            ))}
          </div>
        );
      case 4: // Skills & Languages
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="font-semibold">Compétences</h3>
              <button onClick={() => addItem('skills')} className="flex items-center space-x-2 bg-blue-600 text-white px-3 py-1 rounded-lg text-sm"><SafeIcon icon={FiPlus} /><span>Ajouter</span></button>
              {formData.skills.map((skill, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input type="text" value={skill.name} onChange={(e) => handleInputChange('skills', 'name', e.target.value, index)} placeholder="Compétence" className="flex-grow p-2 border rounded" />
                  <input type="range" min="1" max="5" value={skill.level} onChange={(e) => handleInputChange('skills', 'level', parseInt(e.target.value), index)} className="w-24" />
                  <button onClick={() => removeItem('skills', index)} className="text-red-500"><SafeIcon icon={FiTrash2} /></button>
                </div>
              ))}
            </div>
            <div className="space-y-4">
              <h3 className="font-semibold">Langues</h3>
              <button onClick={() => addItem('languages')} className="flex items-center space-x-2 bg-blue-600 text-white px-3 py-1 rounded-lg text-sm"><SafeIcon icon={FiPlus} /><span>Ajouter</span></button>
              {formData.languages.map((lang, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input type="text" value={lang.name} onChange={(e) => handleInputChange('languages', 'name', e.target.value, index)} placeholder="Langue" className="flex-grow p-2 border rounded" />
                  <select value={lang.level} onChange={(e) => handleInputChange('languages', 'level', e.target.value, index)} className="p-2 border rounded">
                    <option>Natif</option>
                    <option>Courant</option>
                    <option>Intermédiaire</option>
                    <option>Débutant</option>
                  </select>
                  <button onClick={() => removeItem('languages', index)} className="text-red-500"><SafeIcon icon={FiTrash2} /></button>
                </div>
              ))}
            </div>
          </div>
        );
      case 5: // Hobbies
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Loisirs</label>
            <input 
              type="text" 
              value={formData.personalInfo.hobbies} 
              onChange={(e) => handleInputChange('personalInfo', 'hobbies', e.target.value)} 
              placeholder="Ex: Football, Lecture, Musique" 
              className="w-full px-4 py-3 border border-gray-300 rounded-lg" 
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center">
            {steps.map((step, index) => (
              <React.Fragment key={index}>
                <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${index <= currentStep ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-300'}`}>
                  <SafeIcon icon={step.icon} className="w-4 h-4" />
                </div>
                {index < steps.length - 1 && <div className={`flex-1 h-1 mx-2 ${index < currentStep ? 'bg-blue-600' : 'bg-gray-300'}`}></div>}
              </React.Fragment>
            ))}
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mt-4">{steps[currentStep].title}</h2>
        </div>
        <motion.div key={currentStep} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white rounded-2xl shadow-xl p-8">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          {renderStepContent()}
        </motion.div>
        <div className="flex justify-between mt-8">
          <button onClick={prevStep} disabled={currentStep === 0} className="px-6 py-3 border rounded-lg disabled:opacity-50">Précédent</button>
          <button onClick={nextStep} disabled={loading} className="px-6 py-3 bg-blue-600 text-white rounded-lg disabled:opacity-50 flex items-center">
            {loading ? 'Chargement...' : (currentStep === steps.length - 1 ? 'Prévisualiser le CV' : 'Suivant')}
            {currentStep === steps.length - 1 && !loading && <SafeIcon icon={FiSave} className="ml-2" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateCV;