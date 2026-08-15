/**
 * Export PDF via l'impression navigateur.
 *
 * Le nom du document imprimé est repris par les navigateurs comme nom de
 * fichier par défaut dans « Enregistrer au format PDF » : on le remplace le
 * temps de l'impression pour obtenir « cv-jean-dupont.pdf » plutôt que
 * « CV Intelligence.pdf ».
 */
export const printDocument = (fileName = 'document') => {
  const previousTitle = document.title;
  document.title = fileName;

  const restore = () => {
    document.title = previousTitle;
    window.removeEventListener('afterprint', restore);
  };

  window.addEventListener('afterprint', restore);

  // Laisse le temps au navigateur d'appliquer le titre et les styles
  // d'impression avant d'ouvrir la boîte de dialogue.
  window.setTimeout(() => {
    window.print();
    // Filet de sécurité : certains navigateurs n'émettent pas `afterprint`.
    window.setTimeout(restore, 1500);
  }, 80);
};
