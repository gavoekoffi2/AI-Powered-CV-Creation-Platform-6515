import React, { useId } from 'react';

/**
 * Champ de formulaire avec label visible et message d'erreur relié en ARIA.
 *
 * Les formulaires n'utilisaient que des `placeholder` en guise de label : dès
 * que l'utilisateur commençait à saisir, il ne savait plus à quoi correspondait
 * le champ — et les lecteurs d'écran n'avaient aucun intitulé.
 */
const Field = ({ label, error, hint, required = false, children, className = '' }) => {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-0.5 text-red-600" aria-hidden="true">*</span>}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? errorId : hint ? hintId : undefined,
        className: `w-full rounded-lg border px-4 py-3 text-gray-900 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
          error ? 'border-red-400 bg-red-50/40' : 'border-gray-300'
        }`,
      })}
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="mt-1.5 text-sm text-gray-500">
            {hint}
          </p>
        )
      )}
    </div>
  );
};

export default Field;
