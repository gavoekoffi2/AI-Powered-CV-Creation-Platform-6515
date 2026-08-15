import { MAX_UPLOAD_SIZE, MAX_UPLOAD_SIZE_MB, PHOTO_MAX_DIMENSION } from '../config/constants';

/**
 * Validation d'un fichier importé.
 *
 * Avant, les pages faisaient `if (file.type === 'application/pdf') setFile(file)`
 * — un mauvais format ou un fichier de 40 Mo était donc ignoré *en silence* :
 * l'utilisateur cliquait, rien ne se passait, aucun message. C'est le bug
 * d'expérience le plus signalé sur ce type de plateforme.
 *
 * @returns {{ok: true} | {ok: false, error: string}}
 */
export const validateFile = (file, { acceptedTypes = [], acceptedExtensions = [], maxSize = MAX_UPLOAD_SIZE } = {}) => {
  if (!file) return { ok: false, error: 'Aucun fichier sélectionné.' };

  const name = file.name || '';
  const extension = name.includes('.') ? `.${name.split('.').pop().toLowerCase()}` : '';

  // Certains navigateurs/OS renvoient un type MIME vide : on retombe sur l'extension.
  const typeOk = acceptedTypes.length === 0 || (file.type && acceptedTypes.includes(file.type));
  const extensionOk = acceptedExtensions.length === 0 || acceptedExtensions.includes(extension);

  if (!typeOk && !extensionOk) {
    return {
      ok: false,
      error: `Format non pris en charge${extension ? ` (${extension})` : ''}. Formats acceptés : ${acceptedExtensions.join(', ')}.`,
    };
  }

  if (file.size === 0) {
    return { ok: false, error: 'Le fichier est vide.' };
  }

  if (file.size > maxSize) {
    return {
      ok: false,
      error: `Fichier trop volumineux (${formatFileSize(file.size)}). Maximum : ${MAX_UPLOAD_SIZE_MB} Mo.`,
    };
  }

  return { ok: true };
};

export const formatFileSize = (bytes) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 Ko';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
};

/**
 * Lit une image et la redimensionne avant stockage.
 * Une photo de 4 Mo encodée en base64 pèse ~5,4 Mo et fait exploser le quota
 * localStorage (5 Mo) : le CV n'était alors jamais sauvegardé.
 */
export const readImageAsResizedDataURL = (file, maxDimension = PHOTO_MAX_DIMENSION) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Impossible de lire le fichier.'));
    reader.onload = (event) => {
      const image = new Image();
      image.onerror = () => reject(new Error("Ce fichier n'est pas une image valide."));
      image.onload = () => {
        const ratio = Math.min(1, maxDimension / Math.max(image.width, image.height));
        const width = Math.round(image.width * ratio);
        const height = Math.round(image.height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext('2d');
        if (!context) {
          resolve(event.target.result);
          return;
        }
        context.drawImage(image, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      image.src = event.target.result;
    };

    reader.readAsDataURL(file);
  });

/**
 * Déclenche un vrai téléchargement de fichier texte (CSV, lettre, …).
 * Avant, le code faisait `link.href = '#'` : le clic ne téléchargeait rien.
 * Le BOM UTF-8 est nécessaire pour que les accents s'affichent dans Excel.
 */
export const downloadTextFile = (filename, content, { mimeType = 'text/plain;charset=utf-8', bom = false } = {}) => {
  const blob = new Blob([bom ? `\uFEFF${content}` : content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Libération différée : Safari annule le téléchargement si l'URL est révoquée trop tôt.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
