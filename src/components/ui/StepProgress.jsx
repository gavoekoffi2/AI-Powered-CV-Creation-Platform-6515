import React from 'react';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../../common/SafeIcon';

const { FiCheck } = FiIcons;

/**
 * Indicateur d'étapes partagé (création, mise à jour, adaptation).
 * Les trois pages dupliquaient ce bloc avec des comportements légèrement
 * différents. Ici, une étape déjà franchie est cliquable : l'utilisateur peut
 * revenir corriger sa saisie sans repartir de zéro.
 */
const StepProgress = ({ steps, current, onStepClick, maxReached = current }) => (
  <nav aria-label="Progression" className="mb-8">
    <ol className="flex items-center">
      {steps.map((step, index) => {
        const title = typeof step === 'string' ? step : step.title;
        const isDone = index < current;
        const isCurrent = index === current;
        const reachable = index <= maxReached && Boolean(onStepClick);

        const circle = (
          <span
            className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors ${
              isDone
                ? 'border-blue-600 bg-blue-600 text-white'
                : isCurrent
                  ? 'border-blue-600 bg-white text-blue-600 ring-4 ring-blue-100'
                  : 'border-gray-300 bg-white text-gray-400'
            }`}
          >
            {isDone ? <SafeIcon icon={FiCheck} className="h-5 w-5" /> : index + 1}
          </span>
        );

        return (
          <li key={title} className={`flex items-center ${index < steps.length - 1 ? 'flex-1' : ''}`}>
            <div className="flex flex-col items-center">
              {reachable && !isCurrent ? (
                <button
                  type="button"
                  onClick={() => onStepClick(index)}
                  className="rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  aria-label={`Revenir à l'étape ${index + 1} : ${title}`}
                >
                  {circle}
                </button>
              ) : (
                <span aria-current={isCurrent ? 'step' : undefined}>{circle}</span>
              )}
              <span
                className={`mt-2 hidden max-w-[9rem] text-center text-xs sm:block ${
                  isCurrent ? 'font-semibold text-blue-700' : 'text-gray-500'
                }`}
              >
                {title}
              </span>
            </div>
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`mx-2 h-1 flex-1 rounded ${index < current ? 'bg-blue-600' : 'bg-gray-300'}`}
              />
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);

export default StepProgress;
