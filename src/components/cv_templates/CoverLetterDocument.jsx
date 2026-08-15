import React from 'react';

/**
 * Mise en page de la lettre de motivation (format courrier français).
 * C'est le livrable qui manquait complètement au parcours « offre + CV » :
 * la page demandait les deux documents et ne produisait jamais de lettre.
 */
const CoverLetterDocument = ({ letter }) => {
  if (!letter) return null;

  const { header = {}, subject, body } = letter;

  return (
    <div className="w-full flex-1 bg-white p-12 font-serif text-[13px] leading-relaxed text-gray-900">
      <div className="mb-10 flex justify-between gap-8">
        <address className="not-italic">
          <p className="font-semibold">{header.author}</p>
          {header.address && <p>{header.address}</p>}
          {header.phone && <p>{header.phone}</p>}
          {header.email && <p>{header.email}</p>}
        </address>
        <p className="whitespace-nowrap text-right">
          {header.place ? `${header.place}, le ` : 'Le '}
          {header.date}
        </p>
      </div>

      {subject && <p className="mb-8 font-semibold underline underline-offset-4">{subject}</p>}

      <div className="space-y-3 whitespace-pre-line text-justify">{body}</div>
    </div>
  );
};

export default CoverLetterDocument;
