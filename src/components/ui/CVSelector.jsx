import React from 'react';
import { Link } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../../common/SafeIcon';
import { getCVLabel, getCompleteness, safeDate } from '../../utils/cv';

const { FiFileText, FiPlus, FiCheck } = FiIcons;

const formatDate = (value) => {
  const date = safeDate(value);
  return date ? new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(date) : '—';
};

/**
 * Sélection d'un CV déjà présent sur la plateforme.
 *
 * Les parcours « Adapter » et « Mettre à jour » obligeaient l'utilisateur à
 * réimporter un PDF même quand il venait de créer son CV ici : ses données
 * étaient à deux mètres, inaccessibles.
 */
const CVSelector = ({ cvs, selectedId, onSelect, emptyHint = 'Vous n’avez pas encore de CV enregistré.' }) => {
  if (!cvs.length) {
    return (
      <div className="rounded-xl border-2 border-dashed border-gray-300 p-6 text-center">
        <SafeIcon icon={FiFileText} className="mx-auto mb-3 h-10 w-10 text-gray-300" />
        <p className="text-gray-600">{emptyHint}</p>
        <Link
          to="/create-cv"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition-colors hover:bg-blue-700"
        >
          <SafeIcon icon={FiPlus} className="h-4 w-4" />
          Créer un CV
        </Link>
      </div>
    );
  }

  return (
    <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
      {cvs.map((cv) => {
        const selected = cv.id === selectedId;
        return (
          <li key={cv.id}>
            <button
              type="button"
              onClick={() => onSelect(cv.id)}
              aria-pressed={selected}
              className={`w-full rounded-lg border-2 p-4 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${
                selected ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-gray-900">{cv.label || getCVLabel(cv)}</p>
                  <p className="truncate text-sm text-gray-600">{cv.personalInfo?.title || 'Poste non renseigné'}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Modifié le {formatDate(cv.updatedAt || cv.createdAt)} · {getCompleteness(cv)} % complété
                  </p>
                </div>
                {selected && (
                  <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                    <SafeIcon icon={FiCheck} className="h-4 w-4" />
                  </span>
                )}
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
};

export default CVSelector;
