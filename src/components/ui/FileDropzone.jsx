import React, { useCallback, useId, useRef, useState } from 'react';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../../common/SafeIcon';
import { formatFileSize, validateFile } from '../../utils/files';
import { MAX_UPLOAD_SIZE_MB } from '../../config/constants';

const { FiUploadCloud, FiFile, FiX, FiAlertCircle } = FiIcons;

/**
 * Zone d'import de fichier partagée par « Analyser », « Mettre à jour » et
 * « Adapter ».
 *
 * Les trois pages avaient chacune leur propre implémentation, toutes avec les
 * mêmes défauts :
 *  - un fichier au mauvais format était ignoré sans le moindre message ;
 *  - la limite « 10 Mo » affichée n'était jamais vérifiée ;
 *  - après suppression, re-sélectionner LE MÊME fichier ne déclenchait plus
 *    rien (la valeur de l'input n'était pas réinitialisée) ;
 *  - le glisser-déposer n'existait que sur une page sur trois.
 */
const FileDropzone = ({
  file,
  onFile,
  onClear,
  label = 'Glissez-déposez votre fichier ici',
  hint,
  acceptedTypes = [],
  acceptedExtensions = [],
  buttonLabel = 'Parcourir les fichiers',
  icon = FiUploadCloud,
  compact = false,
  disabled = false,
}) => {
  const inputRef = useRef(null);
  const dragDepth = useRef(0);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const inputId = useId();
  const errorId = `${inputId}-error`;

  const accept = acceptedExtensions.join(',');

  const handleCandidate = useCallback(
    (candidate) => {
      const result = validateFile(candidate, { acceptedTypes, acceptedExtensions });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setError('');
      onFile(candidate);
    },
    [acceptedTypes, acceptedExtensions, onFile]
  );

  const handleInputChange = (event) => {
    const candidate = event.target.files?.[0];
    // Réinitialisation immédiate : sans cela, choisir deux fois de suite le même
    // fichier ne déclenche pas de second `change`.
    event.target.value = '';
    if (candidate) handleCandidate(candidate);
  };

  // Un compteur de profondeur évite le clignotement provoqué par les
  // `dragleave` émis par les éléments enfants.
  const handleDragEnter = (event) => {
    event.preventDefault();
    dragDepth.current += 1;
    setDragActive(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setDragActive(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    dragDepth.current = 0;
    setDragActive(false);
    if (disabled) return;
    const candidate = event.dataTransfer?.files?.[0];
    if (candidate) handleCandidate(candidate);
  };

  const handleClear = () => {
    setError('');
    onClear?.();
  };

  return (
    <div>
      <div
        className={`rounded-xl border-2 border-dashed text-center transition-colors ${compact ? 'p-6' : 'p-8'} ${
          dragActive ? 'border-blue-500 bg-blue-50' : error ? 'border-red-300 bg-red-50/40' : 'border-gray-300 hover:border-gray-400'
        } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
        onDragEnter={handleDragEnter}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {file ? (
          <div className="space-y-3">
            <SafeIcon icon={FiFile} className="mx-auto h-10 w-10 text-blue-600" />
            <div>
              <p className="break-all font-medium text-gray-900">{file.name}</p>
              <p className="text-sm text-gray-600">{formatFileSize(file.size)}</p>
            </div>
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="rounded text-sm font-medium text-blue-600 underline underline-offset-2 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Remplacer
              </button>
              {onClear && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1 rounded text-sm font-medium text-red-600 underline underline-offset-2 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <SafeIcon icon={FiX} className="h-4 w-4" />
                  Supprimer
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <SafeIcon icon={icon} className={`mx-auto text-gray-400 ${compact ? 'h-10 w-10' : 'h-14 w-14'}`} />
            <p className="text-gray-600">{label}</p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={disabled}
              className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {buttonLabel}
            </button>
            <p className="text-sm text-gray-500">
              {hint || `Formats : ${acceptedExtensions.join(', ')} — ${MAX_UPLOAD_SIZE_MB} Mo maximum`}
            </p>
          </div>
        )}

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          className="sr-only"
          accept={accept}
          disabled={disabled}
          onChange={handleInputChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-2 flex items-start gap-2 text-sm text-red-600">
          <SafeIcon icon={FiAlertCircle} className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};

export default FileDropzone;
