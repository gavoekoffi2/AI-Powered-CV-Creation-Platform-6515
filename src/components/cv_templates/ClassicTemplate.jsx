import React from 'react';
import SafeIcon from '../../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiMail, FiPhone, FiMapPin, FiGlobe, FiBriefcase, FiBook, FiCode, FiHeart } = FiIcons;

const ClassicTemplate = ({ data }) => {
  // Templates are rendered from user-entered data that may still be partial,
  // so every collection falls back to an empty value instead of crashing.
  const {
    personalInfo = {},
    summary = '',
    experience = [],
    education = [],
    skills = [],
    languages = []
  } = data || {};

  return (
    <div className="w-full h-full bg-white font-sans text-gray-800 p-8">
      {/* Header */}
      <div className="text-center border-b-2 border-gray-300 pb-4 mb-6">
        <h1 className="text-3xl font-bold">{personalInfo.firstName} {personalInfo.lastName}</h1>
        <p className="text-xl text-gray-600 mt-1">{personalInfo.title}</p>
        <div className="flex justify-center space-x-6 mt-3 text-sm">
          {personalInfo.email && (
            <div className="flex items-center">
              <SafeIcon icon={FiMail} className="w-4 h-4 mr-1" />
              <span>{personalInfo.email}</span>
            </div>
          )}
          {personalInfo.phone && (
            <div className="flex items-center">
              <SafeIcon icon={FiPhone} className="w-4 h-4 mr-1" />
              <span>{personalInfo.phone}</span>
            </div>
          )}
          {personalInfo.address && (
            <div className="flex items-center">
              <SafeIcon icon={FiMapPin} className="w-4 h-4 mr-1" />
              <span>{personalInfo.address}</span>
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      {summary && (
        <section className="mb-6">
          <h2 className="text-lg font-bold border-l-4 border-blue-600 pl-2 mb-2">PROFIL</h2>
          <p className="text-sm leading-relaxed">{summary}</p>
        </section>
      )}

      <div className="grid grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="col-span-1 space-y-6">
          {/* Skills */}
          {skills.length > 0 && (
            <section>
              <h2 className="text-lg font-bold border-l-4 border-blue-600 pl-2 mb-2">COMPÉTENCES</h2>
              <div className="space-y-2">
                {skills.map((skill, index) => (
                  <div key={index} className="text-sm">
                    <p className="font-medium">{skill.name}</p>
                    <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                      <div 
                        className="bg-blue-600 h-1.5 rounded-full" 
                        style={{ width: `${skill.level * 20}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Languages */}
          {languages.length > 0 && (
            <section>
              <h2 className="text-lg font-bold border-l-4 border-blue-600 pl-2 mb-2">LANGUES</h2>
              <div className="space-y-2">
                {languages.map((lang, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span>{lang.name}</span>
                    <span className="text-gray-600">{lang.level}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Hobbies */}
          {personalInfo.hobbies && (
            <section>
              <h2 className="text-lg font-bold border-l-4 border-blue-600 pl-2 mb-2">CENTRES D'INTÉRÊT</h2>
              <p className="text-sm">{personalInfo.hobbies}</p>
            </section>
          )}
        </div>

        {/* Right Column */}
        <div className="col-span-2 space-y-6">
          {/* Experience */}
          {experience.length > 0 && (
            <section>
              <h2 className="text-lg font-bold border-l-4 border-blue-600 pl-2 mb-2 flex items-center">
                <SafeIcon icon={FiBriefcase} className="w-4 h-4 mr-2" />
                EXPÉRIENCE PROFESSIONNELLE
              </h2>
              <div className="space-y-4">
                {experience.map((exp, index) => (
                  <div key={index} className="border-l-2 border-gray-300 pl-4 relative">
                    <div className="w-3 h-3 bg-blue-600 rounded-full absolute -left-2.5 top-1"></div>
                    <div className="flex justify-between">
                      <h3 className="font-bold">{exp.position}</h3>
                      <span className="text-sm text-gray-600">{exp.startDate} - {exp.endDate}</span>
                    </div>
                    <p className="text-blue-600 font-medium">{exp.company}</p>
                    <p className="text-sm mt-1">{exp.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Education */}
          {education.length > 0 && (
            <section>
              <h2 className="text-lg font-bold border-l-4 border-blue-600 pl-2 mb-2 flex items-center">
                <SafeIcon icon={FiBook} className="w-4 h-4 mr-2" />
                FORMATION
              </h2>
              <div className="space-y-4">
                {education.map((edu, index) => (
                  <div key={index} className="border-l-2 border-gray-300 pl-4 relative">
                    <div className="w-3 h-3 bg-blue-600 rounded-full absolute -left-2.5 top-1"></div>
                    <div className="flex justify-between">
                      <h3 className="font-bold">{edu.degree}</h3>
                      <span className="text-sm text-gray-600">{edu.startDate} - {edu.endDate}</span>
                    </div>
                    <p className="text-blue-600 font-medium">{edu.institution}</p>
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