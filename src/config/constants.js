// Valeurs métier centralisées.
// Avant : le prix « 500 FCFA » était codé en dur dans 4 fichiers différents,
// ce qui garantissait une incohérence au premier changement de tarif.

export const CV_PRICE = 500;
export const CURRENCY = 'FCFA';
export const CV_PRICE_LABEL = `${CV_PRICE.toLocaleString('fr-FR')} ${CURRENCY}`;

export const MAX_UPLOAD_SIZE_MB = 10;
export const MAX_UPLOAD_SIZE = MAX_UPLOAD_SIZE_MB * 1024 * 1024;

export const MAX_PHOTO_SIZE_MB = 5;
export const MAX_PHOTO_SIZE = MAX_PHOTO_SIZE_MB * 1024 * 1024;

/** Largeur max (px) de la photo de profil après redimensionnement. */
export const PHOTO_MAX_DIMENSION = 512;

export const MIN_PASSWORD_LENGTH = 8;

export const PDF_MIME = 'application/pdf';
export const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export const CV_ACCEPTED_TYPES = [PDF_MIME, DOCX_MIME];
export const CV_ACCEPTED_EXTENSIONS = ['.pdf', '.docx'];

export const JOB_ACCEPTED_TYPES = [PDF_MIME, DOCX_MIME, 'text/plain'];
export const JOB_ACCEPTED_EXTENSIONS = ['.pdf', '.docx', '.txt'];

export const SUPPORT_EMAIL = 'contact@cvintelligence.tg';
export const SUPPORT_PHONE = '+228 90 00 00 00';

export const TEMPLATES = [
  { id: 'modern', name: 'Moderne', description: 'Colonne latérale colorée, idéal pour les profils tech et créatifs.' },
  { id: 'classic', name: 'Classique', description: 'Sobre et lisible, parfait pour les candidatures institutionnelles.' },
  { id: 'creative', name: 'Créatif', description: 'Cartes et dégradés, pour se démarquer visuellement.' },
];
