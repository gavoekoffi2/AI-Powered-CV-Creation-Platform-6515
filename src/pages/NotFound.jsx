import React from 'react';
import { Link } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiCompass } = FiIcons;

/**
 * Page 404.
 * Toutes les URL inconnues étaient silencieusement redirigées vers l'accueil :
 * un lien périmé donnait l'impression que le site avait « perdu » la page, sans
 * jamais le dire.
 */
const NotFound = () => (
  <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
    <SafeIcon icon={FiCompass} className="mb-6 h-16 w-16 text-blue-300" />
    <p className="text-5xl font-bold text-gray-900">404</p>
    <h1 className="mt-3 text-2xl font-semibold text-gray-800">Cette page n'existe pas</h1>
    <p className="mb-8 mt-2 max-w-md text-gray-600">
      Le lien est peut-être périmé, ou l'adresse comporte une erreur.
    </p>
    <div className="flex flex-wrap justify-center gap-3">
      <Link to="/" className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700">
        Retour à l'accueil
      </Link>
      <Link to="/dashboard" className="rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700 hover:bg-gray-50">
        Mon tableau de bord
      </Link>
    </div>
  </div>
);

export default NotFound;
