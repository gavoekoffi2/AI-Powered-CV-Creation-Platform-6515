import React from 'react';
import SafeIcon from '../../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';
import { normalizeCV } from '../../utils/cv';

const { FiMail, FiPhone, FiMapPin } = FiIcons;

const SkillRating = ({ level }) => (
  <div className="flex space-x-1" aria-hidden="true">
    {[...Array(5)].map((_, i) => (
      <span key={i} className={`h-2.5 w-2.5 rounded-full ${i < level ? 'bg-blue-500' : 'bg-gray-300'}`} />
    ))}
  </div>
);

/**
 * Modèle « Moderne ».
 * `normalizeCV` garantit que `skills`, `education` et `experience` sont bien des
 * tableaux : la version précédente appelait `.map()` directement et cassait
 * l'affichage complet du CV dès qu'une section manquait.
 */
const ModernTemplate = ({ data }) => {
  const { personalInfo, summary, experience, education, skills, languages } = normalizeCV(data);

  return (
    <div className="flex w-full flex-1 bg-white font-sans text-gray-800">
      {/* Colonne gauche */}
      <aside className="w-1/3 bg-gray-100 p-6">
        <div className="relative mx-auto mb-6 h-32 w-32">
          <div className="absolute inset-0 -rotate-45 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
          <div className="absolute inset-1.5 rounded-full bg-gray-100 p-1">
            {personalInfo.photo ? (
              <img src={personalInfo.photo} alt="" className="h-full w-full rounded-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-gray-300 text-2xl font-bold text-white">
                {`${personalInfo.firstName.charAt(0)}${personalInfo.lastName.charAt(0)}`.toUpperCase() || '?'}
              </div>
            )}
          </div>
        </div>

        <section className="mb-6">
          <h2 className="mb-3 border-b-2 border-blue-800 pb-1 text-base font-bold text-blue-800">CONTACT</h2>
          <div className="space-y-2 text-xs">
            {personalInfo.email && (
              <p className="flex items-start gap-2 break-all">
                <SafeIcon icon={FiMail} className="mt-0.5 h-4 w-4 flex-shrink-0 text-blue-600" />
                <span>{personalInfo.email}</span>
              </p>
            )}
            {personalInfo.phone && (
              <p className="flex items-start gap-2">
                <SafeIcon icon={FiPhone} className="mt-0.5 h-4 w-4 flex-shrink-0 text-blue-600" />
                <span>{personalInfo.phone}</span>
              </p>
            )}
            {personalInfo.address && (
              <p className="flex items-start gap-2">
                <SafeIcon icon={FiMapPin} className="mt-0.5 h-4 w-4 flex-shrink-0 text-blue-600" />
                <span>{personalInfo.address}</span>
              </p>
            )}
          </div>
        </section>

        {skills.length > 0 && (
          <section className="mb-6">
            <h2 className="mb-3 border-b-2 border-blue-800 pb-1 text-base font-bold text-blue-800">COMPÉTENCES</h2>
            <div className="space-y-2 text-xs">
              {skills.map((skill, index) => (
                <div key={`${skill.name}-${index}`}>
                  <p className="font-medium">{skill.name}</p>
                  <SkillRating level={skill.level} />
                </div>
              ))}
            </div>
          </section>
        )}

        {languages.length > 0 && (
          <section className="mb-6">
            <h2 className="mb-3 border-b-2 border-blue-800 pb-1 text-base font-bold text-blue-800">LANGUES</h2>
            <ul className="space-y-1 text-xs">
              {languages.map((lang, index) => (
                <li key={`${lang.name}-${index}`} className="flex justify-between gap-2">
                  <span>{lang.name}</span>
                  <span className="text-gray-600">{lang.level}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {personalInfo.hobbies && (
          <section>
            <h2 className="mb-3 border-b-2 border-blue-800 pb-1 text-base font-bold text-blue-800">LOISIRS</h2>
            <p className="text-xs">{personalInfo.hobbies}</p>
          </section>
        )}
      </aside>

      {/* Colonne droite */}
      <main className="relative w-2/3">
        <header className="bg-blue-800 px-8 pb-10 pt-8 text-white">
          <h1 className="text-3xl font-bold tracking-wide">
            {`${personalInfo.firstName} ${personalInfo.lastName}`.trim() || 'Votre nom'}
          </h1>
          {personalInfo.title && <p className="mt-1 text-base text-blue-200">{personalInfo.title}</p>}
        </header>

        <div className="space-y-6 p-8">
          {summary && (
            <section>
              <h2 className="mb-2 border-b-2 border-blue-800 pb-1 text-base font-bold text-blue-800">À PROPOS DE MOI</h2>
              <p className="text-xs leading-relaxed">{summary}</p>
            </section>
          )}

          {experience.length > 0 && (
            <section>
              <h2 className="mb-3 border-b-2 border-blue-800 pb-1 text-base font-bold text-blue-800">EXPÉRIENCE</h2>
              <div className="ml-2 space-y-4 border-l-2 border-blue-800 pl-6">
                {experience.map((exp, index) => (
                  <div key={index} className="relative">
                    <span className="absolute -left-[1.85rem] top-1 h-3 w-3 rounded-full bg-blue-800" />
                    {(exp.startDate || exp.endDate) && (
                      <p className="text-[11px] text-gray-500">
                        {[exp.startDate, exp.endDate].filter(Boolean).join(' - ')}
                      </p>
                    )}
                    <h3 className="text-sm font-bold">{exp.position}</h3>
                    {exp.company && <p className="text-xs font-semibold text-blue-700">{exp.company}</p>}
                    {exp.description && <p className="mt-1 text-xs text-gray-600">{exp.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {education.length > 0 && (
            <section>
              <h2 className="mb-3 border-b-2 border-blue-800 pb-1 text-base font-bold text-blue-800">FORMATION</h2>
              <div className="ml-2 space-y-4 border-l-2 border-blue-800 pl-6">
                {education.map((edu, index) => (
                  <div key={index} className="relative">
                    <span className="absolute -left-[1.85rem] top-1 h-3 w-3 rounded-full bg-blue-800" />
                    {(edu.startDate || edu.endDate) && (
                      <p className="text-[11px] text-gray-500">
                        {[edu.startDate, edu.endDate].filter(Boolean).join(' - ')}
                      </p>
                    )}
                    <h3 className="text-sm font-bold">{edu.degree}</h3>
                    {edu.institution && <p className="text-xs">{edu.institution}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
};

export default ModernTemplate;
