// src/components/cv_templates/CreativeTemplate.jsx
import React from 'react';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../../common/SafeIcon';

const { FiMail, FiPhone, FiMapPin, FiLinkedin, FiTwitter, FiAward, FiBriefcase, FiCpu, FiBookOpen } = FiIcons;

const CreativeTemplate = ({ cvData }) => {
    if (!cvData) return <div className="text-center p-8 text-gray-500">Aucune donnée de CV disponible.</div>;

    const { personalInfo, summary, experience, education, skills } = cvData;

    return (
        <div className="bg-white rounded-lg shadow-2xl flex max-w-4xl mx-auto font-serif">
            {/* Sidebar */}
            <aside className="w-1/3 bg-gradient-to-br from-gray-800 to-gray-900 text-white p-8">
                <div className="text-center mb-10">
                    <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4 ring-4 ring-indigo-500">
                         <span className="text-4xl font-bold text-white">{personalInfo?.firstName?.[0]}{personalInfo?.lastName?.[0]}</span>
                    </div>
                    <h1 className="text-2xl font-bold">{personalInfo?.firstName} {personalInfo?.lastName}</h1>
                    <h2 className="text-md text-indigo-400 font-medium">{personalInfo?.title}</h2>
                </div>

                <div className="space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold text-indigo-400 uppercase tracking-wider mb-3">Contact</h3>
                        <ul className="space-y-2 text-sm text-gray-300">
                            <li className="flex items-start"><SafeIcon icon={FiMail} className="mr-3 mt-1 text-indigo-400" /> {personalInfo?.email}</li>
                            <li className="flex items-start"><SafeIcon icon={FiPhone} className="mr-3 mt-1 text-indigo-400" /> {personalInfo?.phone}</li>
                            <li className="flex items-start"><SafeIcon icon={FiMapPin} className="mr-3 mt-1 text-indigo-400" /> {personalInfo?.address}</li>
                             {personalInfo?.linkedin && <li className="flex items-start"><SafeIcon icon={FiLinkedin} className="mr-3 mt-1 text-indigo-400" /> {personalInfo.linkedin}</li>}
                            {personalInfo?.twitter && <li className="flex items-start"><SafeIcon icon={FiTwitter} className="mr-3 mt-1 text-indigo-400" /> {personalInfo.twitter}</li>}
                        </ul>
                    </div>

                    {skills && skills.length > 0 && (
                        <div>
                            <h3 className="text-lg font-semibold text-indigo-400 uppercase tracking-wider mb-3">Compétences</h3>
                            <ul className="space-y-2 text-sm">
                                {skills.map((skill, index) => (
                                    <li key={index} className="flex items-center">
                                        <SafeIcon icon={FiCpu} className="mr-2 text-indigo-400" />
                                        <span>{skill.name}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </aside>

            {/* Main Content */}
            <main className="w-2/3 p-10">
                {summary && (
                    <section className="mb-8">
                        <h3 className="text-2xl font-bold text-gray-800 flex items-center mb-4">
                            <SafeIcon icon={FiAward} className="mr-3 text-indigo-600" />
                            Profil
                        </h3>
                        <p className="text-gray-700 leading-relaxed text-justify">{summary}</p>
                    </section>
                )}

                {experience && experience.length > 0 && (
                    <section className="mb-8">
                       <h3 className="text-2xl font-bold text-gray-800 flex items-center mb-4">
                            <SafeIcon icon={FiBriefcase} className="mr-3 text-indigo-600" />
                           Expérience
                        </h3>
                        <div className="space-y-6">
                            {experience.map((exp, index) => (
                                <div key={index} className="pl-4 border-l-4 border-indigo-500">
                                    <h4 className="text-lg font-semibold text-gray-800">{exp.position}</h4>
                                    <div className="flex justify-between items-baseline mb-1">
                                         <p className="text-md text-gray-600 font-medium">{exp.company}</p>
                                         <p className="text-sm text-gray-500">{exp.startDate} - {exp.endDate}</p>
                                    </div>
                                    <ul className="list-disc list-inside text-gray-700 space-y-1 text-sm pl-2">
                                        {exp.responsibilities.split('\n').map((item, i) => item && <li key={i}>{item}</li>)}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                 {education && education.length > 0 && (
                     <section>
                       <h3 className="text-2xl font-bold text-gray-800 flex items-center mb-4">
                            <SafeIcon icon={FiBookOpen} className="mr-3 text-indigo-600" />
                           Éducation
                        </h3>
                        <div className="space-y-4">
                            {education.map((edu, index) => (
                                <div key={index} className="pl-4 border-l-4 border-indigo-500">
                                    <h4 className="text-lg font-semibold text-gray-800">{edu.degree}</h4>
                                    <p className="text-md text-gray-600 font-medium">{edu.institution}</p>
                                    <p className="text-sm text-gray-500">{edu.year}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
};

export default CreativeTemplate;