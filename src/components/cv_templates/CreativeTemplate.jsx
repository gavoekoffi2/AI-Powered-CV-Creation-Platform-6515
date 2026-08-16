import React from 'react';
import SafeIcon from '../../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiMail, FiPhone, FiMapPin, FiGlobe, FiBriefcase, FiBook, FiCode, FiHeart } = FiIcons;

const CreativeTemplate = ({ data }) => {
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
    <div className="w-full h-full bg-gradient-to-br from-purple-50 to-indigo-100 font-sans text-gray-800 p-8">
      {/* Header with Photo */}
      <div className="flex items-center mb-8">
        <div className="w-32 h-32 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center relative overflow-hidden">
          {personalInfo.photo ? (
            <img src={personalInfo.photo} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <div className="text-white text-4xl font-bold">{(personalInfo.firstName || '').charAt(0)}{(personalInfo.lastName || '').charAt(0)}</div>
          )}
          <div className="absolute inset-0 rounded-full border-4 border-white"></div>
        </div>
        <div className="ml-6">
          <h1 className="text-4xl font-bold text-gray-900">{personalInfo.firstName} {personalInfo.lastName}</h1>
          <p className="text-2xl text-purple-600 mt-1">{personalInfo.title}</p>
          <div className="flex flex-wrap gap-4 mt-3">
            {personalInfo.email && (
              <div className="flex items-center bg-white px-3 py-1 rounded-full shadow-sm">
                <SafeIcon icon={FiMail} className="w-4 h-4 text-purple-600 mr-2" />
                <span className="text-sm">{personalInfo.email}</span>
              </div>
            )}
            {personalInfo.phone && (
              <div className="flex items-center bg-white px-3 py-1 rounded-full shadow-sm">
                <SafeIcon icon={FiPhone} className="w-4 h-4 text-purple-600 mr-2" />
                <span className="text-sm">{personalInfo.phone}</span>
              </div>
            )}
            {personalInfo.address && (
              <div className="flex items-center bg-white px-3 py-1 rounded-full shadow-sm">
                <SafeIcon icon={FiMapPin} className="w-4 h-4 text-purple-600 mr-2" />
                <span className="text-sm">{personalInfo.address}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left Column - Skills & Languages */}
        <div className="col-span-1 space-y-6">
          {/* Skills */}
          {skills.length > 0 && (
            <section className="bg-white rounded-xl p-5 shadow-md">
              <h2 className="text-lg font-bold text-purple-700 mb-3 flex items-center">
                <SafeIcon icon={FiCode} className="w-5 h-5 mr-2" />
                COMPÉTENCES
              </h2>
              <div className="space-y-3">
                {skills.map((skill, index) => (
                  <div key={index}>
                    <div className="flex justify-between mb-1">
                      <span className="font-medium">{skill.name}</span>
                      <span className="text-sm text-gray-600">{skill.level}/5</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2 rounded-full" 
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
            <section className="bg-white rounded-xl p-5 shadow-md">
              <h2 className="text-lg font-bold text-purple-700 mb-3">LANGUES</h2>
              <div className="space-y-3">
                {languages.map((lang, index) => (
                  <div key={index} className="flex justify-between">
                    <span className="font-medium">{lang.name}</span>
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">
                      {lang.level}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Hobbies */}
          {personalInfo.hobbies && (
            <section className="bg-white rounded-xl p-5 shadow-md">
              <h2 className="text-lg font-bold text-purple-700 mb-3 flex items-center">
                <SafeIcon icon={FiHeart} className="w-5 h-5 mr-2" />
                CENTRES D'INTÉRÊT
              </h2>
              <p className="text-sm">{personalInfo.hobbies}</p>
            </section>
          )}
        </div>

        {/* Right Column - Summary, Experience, Education */}
        <div className="col-span-2 space-y-6">
          {/* Summary */}
          {summary && (
            <section className="bg-white rounded-xl p-5 shadow-md">
              <h2 className="text-lg font-bold text-purple-700 mb-3">À PROPOS DE MOI</h2>
              <p className="text-sm leading-relaxed">{summary}</p>
            </section>
          )}

          {/* Experience */}
          {experience.length > 0 && (
            <section className="bg-white rounded-xl p-5 shadow-md">
              <h2 className="text-lg font-bold text-purple-700 mb-3 flex items-center">
                <SafeIcon icon={FiBriefcase} className="w-5 h-5 mr-2" />
                EXPÉRIENCE PROFESSIONNELLE
              </h2>
              <div className="space-y-5">
                {experience.map((exp, index) => (
                  <div key={index} className="relative pl-6 border-l-2 border-purple-200">
                    <div className="absolute -left-2.5 top-1 w-4 h-4 bg-purple-500 rounded-full"></div>
                    <div className="flex justify-between">
                      <h3 className="font-bold text-lg">{exp.position}</h3>
                      <span className="text-sm text-gray-600 bg-purple-100 px-2 py-1 rounded">
                        {exp.startDate} - {exp.endDate}
                      </span>
                    </div>
                    <p className="text-purple-600 font-medium">{exp.company}</p>
                    <p className="text-sm mt-2">{exp.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Education */}
          {education.length > 0 && (
            <section className="bg-white rounded-xl p-5 shadow-md">
              <h2 className="text-lg font-bold text-purple-700 mb-3 flex items-center">
                <SafeIcon icon={FiBook} className="w-5 h-5 mr-2" />
                FORMATION
              </h2>
              <div className="space-y-5">
                {education.map((edu, index) => (
                  <div key={index} className="relative pl-6 border-l-2 border-purple-200">
                    <div className="absolute -left-2.5 top-1 w-4 h-4 bg-purple-500 rounded-full"></div>
                    <div className="flex justify-between">
                      <h3 className="font-bold text-lg">{edu.degree}</h3>
                      <span className="text-sm text-gray-600 bg-purple-100 px-2 py-1 rounded">
                        {edu.startDate} - {edu.endDate}
                      </span>
                    </div>
                    <p className="text-purple-600 font-medium">{edu.institution}</p>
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