import React from 'react';
import SafeIcon from '../../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiMail, FiPhone, FiMapPin, FiGlobe } = FiIcons;

const ModernTemplate = ({ data }) => {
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

  const SkillRating = ({ level }) => (
    <div className="flex space-x-1">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className={`w-3 h-3 rounded-full ${i < level ? 'bg-blue-500' : 'bg-gray-300'}`}
        ></div>
      ))}
    </div>
  );

  return (
    <div className="w-full h-full bg-white flex font-sans text-gray-800">
      {/* Left Column */}
      <div className="w-1/3 bg-gray-100 p-8">
        <div className="relative w-40 h-40 mx-auto -mt-20 mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transform -rotate-45"></div>
          <div className="absolute inset-1.5 bg-gray-100 rounded-full p-1">
            {personalInfo.photo ? (
                <img src={personalInfo.photo} alt="Profile" className="w-full h-full rounded-full object-cover" />
            ) : (
                <div className="w-full h-full rounded-full bg-gray-300"></div>
            )}
          </div>
        </div>

        <section className="mb-8">
          <h2 className="text-xl font-bold text-blue-800 border-b-2 border-blue-800 pb-1 mb-4">CONTACT</h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-center">
              <SafeIcon icon={FiMail} className="w-5 h-5 text-blue-600 mr-3" />
              <span>{personalInfo.email}</span>
            </div>
            <div className="flex items-center">
              <SafeIcon icon={FiPhone} className="w-5 h-5 text-blue-600 mr-3" />
              <span>{personalInfo.phone}</span>
            </div>
            <div className="flex items-center">
              <SafeIcon icon={FiMapPin} className="w-5 h-5 text-blue-600 mr-3" />
              <span>{personalInfo.address}</span>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-bold text-blue-800 border-b-2 border-blue-800 pb-1 mb-4">COMPÉTENCES</h2>
          <div className="space-y-3 text-sm">
            {skills.map((skill, index) => (
              <div key={index}>
                <p className="font-medium">{skill.name}</p>
                <SkillRating level={skill.level} />
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-blue-800 border-b-2 border-blue-800 pb-1 mb-4">LOISIRS</h2>
          <p className="text-sm">{personalInfo.hobbies}</p>
        </section>
      </div>

      {/* Right Column */}
      <div className="w-2/3 p-8 relative">
        <div className="absolute top-0 right-0 h-48 w-full bg-blue-800" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 60%, 0 100%)' }}></div>
        <div className="relative z-10">
          <div className="text-white mb-16">
            <h1 className="text-4xl font-bold tracking-wider">{personalInfo.firstName} {personalInfo.lastName}</h1>
            <p className="text-lg text-blue-200">{personalInfo.title}</p>
          </div>

          <section className="mb-8">
            <h2 className="text-xl font-bold text-blue-800 bg-white inline-block pr-4 relative z-10">À PROPOS DE MOI</h2>
            <div className="border-t-2 border-blue-800 -mt-3 pt-4">
              <p className="text-sm leading-relaxed">{summary}</p>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-bold text-blue-800 bg-white inline-block pr-4 relative z-10">FORMATION</h2>
            <div className="border-l-2 border-blue-800 -mt-3 ml-2 pl-8 space-y-6 pt-6">
              {education.map((edu, index) => (
                <div key={index} className="relative">
                  <div className="absolute -left-9 top-1 w-3 h-3 bg-blue-800 rounded-full"></div>
                  <p className="text-xs text-gray-500">{edu.startDate} - {edu.endDate}</p>
                  <h3 className="font-bold">{edu.institution}</h3>
                  <p className="text-sm">{edu.degree}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-blue-800 bg-white inline-block pr-4 relative z-10">EXPÉRIENCE</h2>
            <div className="border-l-2 border-blue-800 -mt-3 ml-2 pl-8 space-y-6 pt-6">
              {experience.map((exp, index) => (
                <div key={index} className="relative">
                  <div className="absolute -left-9 top-1 w-3 h-3 bg-blue-800 rounded-full"></div>
                  <p className="text-xs text-gray-500">{exp.startDate} - {exp.endDate}</p>
                  <h3 className="font-bold">{exp.company}</h3>
                  <p className="text-sm font-semibold">{exp.position}</p>
                  <p className="text-sm text-gray-600">{exp.description}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ModernTemplate;