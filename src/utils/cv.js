// Modèle de données du CV + garde-fous.
//
// Les templates faisaient `skills.map(...)` et `personalInfo.firstName.charAt(0)`
// sans aucune protection : dès qu'un CV venait d'ailleurs que du formulaire de
// création (CV adapté, CV importé, ancienne version en localStorage), la page
// plantait en écran blanc. `normalizeCV` garantit une forme unique et sûre.

export const createEmptyCV = () => ({
  personalInfo: {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    title: '',
    photo: null,
    hobbies: '',
  },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  languages: [],
  template: 'modern',
});

const asArray = (value) => (Array.isArray(value) ? value : []);

export const normalizeCV = (cv) => {
  const empty = createEmptyCV();
  if (!cv || typeof cv !== 'object') return empty;

  return {
    ...cv,
    personalInfo: { ...empty.personalInfo, ...(cv.personalInfo || {}) },
    summary: typeof cv.summary === 'string' ? cv.summary : '',
    experience: asArray(cv.experience),
    education: asArray(cv.education),
    skills: asArray(cv.skills).map((s) => ({
      name: s?.name ?? '',
      // Le niveau doit rester dans [1,5] : une valeur hors bornes déformait
      // les barres de progression (width: 340%).
      level: Math.min(5, Math.max(1, Number(s?.level) || 1)),
    })),
    languages: asArray(cv.languages),
    template: ['modern', 'classic', 'creative'].includes(cv.template) ? cv.template : 'modern',
  };
};

export const getFullName = (cv) => {
  const { firstName, lastName } = normalizeCV(cv).personalInfo;
  return `${firstName} ${lastName}`.trim();
};

export const getCVLabel = (cv) => getFullName(cv) || normalizeCV(cv).personalInfo.title || 'CV sans titre';

/** Nom de fichier sûr pour le téléchargement. */
export const getCVFileName = (cv, suffix = '') => {
  const base = getFullName(cv) || 'mon-cv';
  const slug = base
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return `cv-${slug}${suffix ? `-${suffix}` : ''}`;
};

/** Date lisible, sans planter sur une date absente ou corrompue. */
export const safeDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * Taux de complétion réel du CV — remplace le « Score moyen : 85/100 »
 * codé en dur sur le tableau de bord.
 */
export const getCompleteness = (cv) => {
  const data = normalizeCV(cv);
  const checks = [
    Boolean(data.personalInfo.firstName && data.personalInfo.lastName),
    Boolean(data.personalInfo.title),
    Boolean(data.personalInfo.email),
    Boolean(data.personalInfo.phone),
    Boolean(data.summary && data.summary.trim().length >= 40),
    data.experience.length > 0,
    data.education.length > 0,
    data.skills.length >= 3,
    data.languages.length > 0,
    Boolean(data.personalInfo.photo || data.personalInfo.address),
  ];
  const score = checks.filter(Boolean).length;
  return Math.round((score / checks.length) * 100);
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isValidEmail = (email) => EMAIL_RE.test(String(email || '').trim());

/** Numéros locaux (8 chiffres) ou internationaux (+228 ...). */
export const isValidPhone = (phone) => {
  const digits = String(phone || '').replace(/[^\d+]/g, '');
  return /^\+?\d{8,15}$/.test(digits);
};

/**
 * Validation par étape de l'assistant de création.
 * Retourne un objet { champ: message } — vide si l'étape est valide.
 */
export const validateStep = (step, data) => {
  const errors = {};
  const cv = normalizeCV(data);

  if (step === 1) {
    if (!cv.personalInfo.firstName.trim()) errors.firstName = 'Le prénom est requis.';
    if (!cv.personalInfo.lastName.trim()) errors.lastName = 'Le nom est requis.';
    if (!cv.personalInfo.title.trim()) errors.title = 'Indiquez le poste visé (ex : Développeur Web).';
    if (!cv.personalInfo.email.trim()) {
      errors.email = "L'email est requis.";
    } else if (!isValidEmail(cv.personalInfo.email)) {
      errors.email = "Format d'email invalide.";
    }
    if (cv.personalInfo.phone && !isValidPhone(cv.personalInfo.phone)) {
      errors.phone = 'Numéro de téléphone invalide.';
    }
  }

  if (step === 2) {
    cv.experience.forEach((exp, index) => {
      if (!exp.position?.trim()) errors[`experience.${index}.position`] = 'Le poste est requis.';
      if (!exp.company?.trim()) errors[`experience.${index}.company`] = "L'entreprise est requise.";
    });
  }

  if (step === 3) {
    cv.education.forEach((edu, index) => {
      if (!edu.degree?.trim()) errors[`education.${index}.degree`] = 'Le diplôme est requis.';
      if (!edu.institution?.trim()) errors[`education.${index}.institution`] = "L'établissement est requis.";
    });
  }

  if (step === 4) {
    cv.skills.forEach((skill, index) => {
      if (!skill.name?.trim()) errors[`skills.${index}.name`] = 'Nommez la compétence ou supprimez la ligne.';
    });
    cv.languages.forEach((lang, index) => {
      if (!lang.name?.trim()) errors[`languages.${index}.name`] = 'Nommez la langue ou supprimez la ligne.';
    });
  }

  return errors;
};

/** Le CV contient-il assez d'informations pour être généré ? */
export const canGenerate = (cv) => {
  const data = normalizeCV(cv);
  return Boolean(
    data.personalInfo.firstName.trim() &&
      data.personalInfo.lastName.trim() &&
      data.personalInfo.title.trim() &&
      isValidEmail(data.personalInfo.email)
  );
};
