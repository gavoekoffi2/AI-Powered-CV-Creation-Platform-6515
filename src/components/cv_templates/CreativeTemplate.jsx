import React from 'react';
import SafeIcon from '../../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';
import { normalizeCV } from '../../utils/cv';

const { FiMail, FiPhone, FiMapPin, FiBriefcase, FiBook, FiCode, FiHeart } = FiIcons;

/** Modèle « Créatif ». */
const CreativeTemplate = ({ data }) => {
  const { personalInfo, summary, experience, education, skills, languages } = normalizeCV(data);

  // `personalInfo.firstName.charAt(0)` plantait sur un CV sans prénom.
  const initials =
    `${personalInfo.firstName.charAt(0)}${personalInfo.lastName.charAt(0)}`.toUpperCase() || 'CV';

  return (
    <div className="w-full flex-1 bg-gradient-to-br from-purple-50 to-indigo-100 p-8 font-sans text-gray-800">
      <header className="mb-6 flex flex-wrap items-center gap-6">
        <div className="relative flex h-28 w-28 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-purple-500 to-indigo-500">
          {personalInfo.photo ? (
            <img src={personalInfo.photo} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-3xl font-bold text-white">{initials}</span>
          )}
          <span className="absolute inset-0 rounded-full border-4 border-white" />
        </div>
        <div className="min-w-0">
          <h1 className="text-3xl font-bold text-gray-900">
            {`${personalInfo.firstName} ${personalInfo.lastName}`.trim() || 'Votre nom'}
          </h1>
          {personalInfo.title && <p className="mt-1 text-xl text-purple-600">{personalInfo.title}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {personalInfo.email && (
              <span className="flex items-center rounded-full bg-white px-3 py-1 shadow-sm">
                <SafeIcon icon={FiMail} className="mr-2 h-3.5 w-3.5 text-purple-600" />
                <span className="text-xs">{personalInfo.email}</span>
              </span>
            )}
            {personalInfo.phone && (
              <span className="flex items-center rounded-full bg-white px-3 py-1 shadow-sm">
                <SafeIcon icon={FiPhone} className="mr-2 h-3.5 w-3.5 text-purple-600" />
                <span className="text-xs">{personalInfo.phone}</span>
              </span>
            )}
            {personalInfo.address && (
              <span className="flex items-center rounded-full bg-white px-3 py-1 shadow-sm">
                <SafeIcon icon={FiMapPin} className="mr-2 h-3.5 w-3.5 text-purple-600" />
                <span className="text-xs">{personalInfo.address}</span>
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-1 space-y-5">
          {skills.length > 0 && (
            <section className="rounded-xl bg-white p-4 shadow-md">
              <h2 className="mb-3 flex items-center text-base font-bold text-purple-700">
                <SafeIcon icon={FiCode} className="mr-2 h-4 w-4" />
                COMPÉTENCES
              </h2>
              <div className="space-y-2">
                {skills.map((skill, index) => (
                  <div key={`${skill.name}-${index}`}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-medium">{skill.name}</span>
                      <span className="text-gray-600">{skill.level}/5</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-gray-200">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500"
                        style={{ width: `${skill.level * 20}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {languages.length > 0 && (
            <section className="rounded-xl bg-white p-4 shadow-md">
              <h2 className="mb-3 text-base font-bold text-purple-700">LANGUES</h2>
              <div className="space-y-2">
                {languages.map((lang, index) => (
                  <div key={`${lang.name}-${index}`} className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium">{lang.name}</span>
                    <span className="rounded-full bg-purple-100 px-2 py-1 text-[11px] text-purple-800">{lang.level}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {personalInfo.hobbies && (
            <section className="rounded-xl bg-white p-4 shadow-md">
              <h2 className="mb-3 flex items-center text-base font-bold text-purple-700">
                <SafeIcon icon={FiHeart} className="mr-2 h-4 w-4" />
                CENTRES D'INTÉRÊT
              </h2>
              <p className="text-xs">{personalInfo.hobbies}</p>
            </section>
          )}
        </div>

        <div className="col-span-2 space-y-5">
          {summary && (
            <section className="rounded-xl bg-white p-4 shadow-md">
              <h2 className="mb-2 text-base font-bold text-purple-700">À PROPOS DE MOI</h2>
              <p className="text-xs leading-relaxed">{summary}</p>
            </section>
          )}

          {experience.length > 0 && (
            <section className="rounded-xl bg-white p-4 shadow-md">
              <h2 className="mb-3 flex items-center text-base font-bold text-purple-700">
                <SafeIcon icon={FiBriefcase} className="mr-2 h-4 w-4" />
                EXPÉRIENCE PROFESSIONNELLE
              </h2>
              <div className="space-y-4">
                {experience.map((exp, index) => (
                  <div key={index} className="relative border-l-2 border-purple-200 pl-5">
                    <span className="absolute -left-[0.55rem] top-1 h-4 w-4 rounded-full bg-purple-500" />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-bold">{exp.position}</h3>
                      {(exp.startDate || exp.endDate) && (
                        <span className="rounded bg-purple-100 px-2 py-0.5 text-[11px] text-gray-600">
                          {[exp.startDate, exp.endDate].filter(Boolean).join(' - ')}
                        </span>
                      )}
                    </div>
                    {exp.company && <p className="text-xs font-medium text-purple-600">{exp.company}</p>}
                    {exp.description && <p className="mt-1 text-xs">{exp.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {education.length > 0 && (
            <section className="rounded-xl bg-white p-4 shadow-md">
              <h2 className="mb-3 flex items-center text-base font-bold text-purple-700">
                <SafeIcon icon={FiBook} className="mr-2 h-4 w-4" />
                FORMATION
              </h2>
              <div className="space-y-4">
                {education.map((edu, index) => (
                  <div key={index} className="relative border-l-2 border-purple-200 pl-5">
                    <span className="absolute -left-[0.55rem] top-1 h-4 w-4 rounded-full bg-purple-500" />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-bold">{edu.degree}</h3>
                      {(edu.startDate || edu.endDate) && (
                        <span className="rounded bg-purple-100 px-2 py-0.5 text-[11px] text-gray-600">
                          {[edu.startDate, edu.endDate].filter(Boolean).join(' - ')}
                        </span>
                      )}
                    </div>
                    {edu.institution && <p className="text-xs font-medium text-purple-600">{edu.institution}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreativeTemplate;
