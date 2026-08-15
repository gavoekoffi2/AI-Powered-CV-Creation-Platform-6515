import React from 'react';
import { motion } from 'framer-motion';

const sizeClasses = {
  small: 'w-4 h-4',
  medium: 'w-8 h-8',
  large: 'w-12 h-12',
};

/**
 * Indicateur de chargement.
 * `fullScreen={false}` évite d'assombrir toute la page pour un simple chargement
 * de section, et `role="status"` annonce l'attente aux lecteurs d'écran.
 */
const LoadingSpinner = ({ size = 'medium', message = 'Chargement...', fullScreen = true }) => {
  const spinner = (
    <div className="flex flex-col items-center space-y-4">
      <div className="relative" aria-hidden="true">
        <div className={`${sizeClasses[size]} rounded-full border-4 border-gray-200`} />
        <div
          className={`${sizeClasses[size]} absolute left-0 top-0 animate-spin rounded-full border-4 border-blue-600 border-t-transparent`}
        />
      </div>
      {message && <p className="font-medium text-gray-700">{message}</p>}
    </div>
  );

  if (!fullScreen) {
    return (
      <div className="flex items-center justify-center py-12" role="status" aria-live="polite">
        {spinner}
        <span className="sr-only">{message}</span>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      role="status"
      aria-live="polite"
    >
      <div className="rounded-lg bg-white p-6 shadow-xl">{spinner}</div>
    </motion.div>
  );
};

export default LoadingSpinner;
