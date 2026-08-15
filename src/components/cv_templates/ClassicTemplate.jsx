import React from 'react';
import SafeIcon from '../../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';
import { normalizeCV } from '../../utils/cv';

const { FiMail, FiPhone, FiMapPin, FiBriefcase, FiBook } = FiIcons;

/** Modèle « Classique » — sobre, très lisible par les ATS. */
const ClassicTemplate = ({ data }) => {
  const { personalInfo, summary, experience, education, skills, languages } = normalizeCV(data);

  return (
    <div className="w-full flex-1 bg-white p-8 font-sans text-gray-800">
      <header className="mb-6 border-b-2 border-gray-300 pb-4 text-center">
        <h1 className="text-2xl font-bold">
          {`${personalInfo.firstName} ${personalInfo.lastName}`.trim() || 'Votre nom'}
        </h1>
        {personalInfo.title && <p className="mt-1 text-lg text-gray-600">{personalInfo.title}</p>}
        <div className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-1 text-xs">
          {personalInfo.email && (
            <span className="flex items-center">
              <SafeIcon icon={FiMail} className="mr-1 h-3.5 w-3.5" />
              {personalInfo.email}
            </span>
          )}
          {personalInfo.phone && (
            <span className="flex items-center">
              <SafeIcon icon={FiPhone} className="mr-1 h-3.5 w-3.5" />
              {personalInfo.phone}
            </span>
          )}
          {personalInfo.address && (
            <span className="flex items-center">
              <SafeIcon icon={FiMapPin} className="mr-1 h-3.5 w-3.5" />
              {personalInfo.address}
            </span>
          )}
        </div>
      </header>

      {summary && (
        <section className="mb-6">
          <h2 className="mb-2 border-l-4 border-blue-600 pl-2 text-base font-bold">PROFIL</h2>
          <p className="text-xs leading-relaxed">{summary}</p>
        </section>
      )}

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-1 space-y-6">
          {skills.length > 0 && (
            <section>
              <h2 className="mb-2 border-l-4 border-blue-600 pl-2 text-base font-bold">COMPÉTENCES</h2>
              <div className="space-y-2">
                {skills.map((skill, index) => (
                  <div key={`${skill.name}-${index}`} className="text-xs">
                    <p className="font-medium">{skill.name}</p>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-gray-200">
                      <div className="h-1.5 rounded-full bg-blue-600" style={{ width: `${skill.level * 20}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {languages.length > 0 && (
            <section>
              <h2 className="mb-2 border-l-4 border-blue-600 pl-2 text-base font-bold">LANGUES</h2>
              <div className="space-y-1">
                {languages.map((lang, index) => (
                  <div key={`${lang.name}-${index}`} className="flex justify-between gap-2 text-xs">
                    <span>{lang.name}</span>
                    <span className="text-gray-600">{lang.level}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {personalInfo.hobbies && (
            <section>
              <h2 className="mb-2 border-l-4 border-blue-600 pl-2 text-base font-bold">CENTRES D'INTÉRÊT</h2>
              <p className="text-xs">{personalInfo.hobbies}</p>
            </section>
          )}
        </div>

        <div className="col-span-2 space-y-6">
          {experience.length > 0 && (
            <section>
              <h2 className="mb-2 flex items-center border-l-4 border-blue-600 pl-2 text-base font-bold">
                <SafeIcon icon={FiBriefcase} className="mr-2 h-4 w-4" />
                EXPÉRIENCE PROFESSIONNELLE
              </h2>
              <div className="space-y-4">
                {experience.map((exp, index) => (
                  <div key={index} className="relative border-l-2 border-gray-300 pl-4">
                    <span className="absolute -left-[0.4rem] top-1 h-3 w-3 rounded-full bg-blue-600" />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-bold">{exp.position}</h3>
                      {(exp.startDate || exp.endDate) && (
                        <span className="text-xs text-gray-600">
                          {[exp.startDate, exp.endDate].filter(Boolean).join(' - ')}
                        </span>
                      )}
                    </div>
                    {exp.company && <p className="text-xs font-medium text-blue-600">{exp.company}</p>}
                    {exp.description && <p className="mt-1 text-xs">{exp.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {education.length > 0 && (
            <section>
              <h2 className="mb-2 flex items-center border-l-4 border-blue-600 pl-2 text-base font-bold">
                <SafeIcon icon={FiBook} className="mr-2 h-4 w-4" />
                FORMATION
              </h2>
              <div className="space-y-4">
                {education.map((edu, index) => (
                  <div key={index} className="relative border-l-2 border-gray-300 pl-4">
                    <span className="absolute -left-[0.4rem] top-1 h-3 w-3 rounded-full bg-blue-600" />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-bold">{edu.degree}</h3>
                      {(edu.startDate || edu.endDate) && (
                        <span className="text-xs text-gray-600">
                          {[edu.startDate, edu.endDate].filter(Boolean).join(' - ')}
                        </span>
                      )}
                    </div>
                    {edu.institution && <p className="text-xs font-medium text-blue-600">{edu.institution}</p>}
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

export default ClassicTemplate;
