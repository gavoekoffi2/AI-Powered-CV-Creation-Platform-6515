// src/components/cv_templates/ModernTemplate.jsx
import React from 'react';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../../common/SafeIcon';

const { FiMail, FiPhone, FiMapPin, FiLinkedin, FiTwitter } = FiIcons;

const ModernTemplate = ({ cvData }) => {
    if (!cvData) return <div className="text-center p-8 text-gray-500">Aucune donnée de CV disponible.</div>;

    const { personalInfo, summary, experience, education, skills } = cvData;

    return (
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-4xl mx-auto font-sans">
            {/* Header */}
            <header className="flex items-center mb-8 border-b pb-6">
                <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mr-6">
                    <span className="text-4xl font-bold text-blue-600">{personalInfo?.firstName?.[0]}{personalInfo?.lastName?.[0]}</span>
                </div>
                <div>
                    <h1 className="text-4xl font-bold text-gray-800">{personalInfo?.firstName} {personalInfo?.lastName}</h1>
                    <h2 className="text-xl text-blue-600 font-semibold">{personalInfo?.title}</h2>
                </div>
            </header>

            {/* Main Content */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Left Column (Contact & Skills) */}
                <aside className="md:col-span-1 space-y-6">
                    <div>
                        <h3 className="text-lg font-bold text-gray-800 border-b-2 border-blue-500 pb-2 mb-4">Contact</h3>
                        <ul className="space-y-2 text-sm text-gray-600">
                            <li className="flex items-center"><SafeIcon icon={FiMail} className="mr-2 text-blue-500" /> {personalInfo?.email}</li>
                            <li className="flex items-center"><SafeIcon icon={FiPhone} className="mr-2 text-blue-500" /> {personalInfo?.phone}</li>
                            <li className="flex items-center"><SafeIcon icon={FiMapPin} className="mr-2 text-blue-500" /> {personalInfo?.address}</li>
                            {personalInfo?.linkedin && <li className="flex items-center"><SafeIcon icon={FiLinkedin} className="mr-2 text-blue-500" /> {personalInfo.linkedin}</li>}
                            {personalInfo?.twitter && <li className="flex items-center"><SafeIcon icon={FiTwitter} className="mr-2 text-blue-500" /> {personalInfo.twitter}</li>}
                        </ul>
                    </div>

                    {skills && skills.length > 0 && (
                        <div>
                            <h3 className="text-lg font-bold text-gray-800 border-b-2 border-blue-500 pb-2 mb-4">Compétences</h3>
                            <div className="flex flex-wrap gap-2">
                                {skills.map((skill, index) => (
                                    <span key={index} className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-1 rounded-full">{skill.name}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    {education && education.length > 0 && (
                         <div>
                            <h3 className="text-lg font-bold text-gray-800 border-b-2 border-blue-500 pb-2 mb-4">Éducation</h3>
                            <div className="space-y-4">
                                {education.map((edu, index) => (
                                    <div key={index} className="text-sm">
                                        <p className="font-bold text-gray-700">{edu.degree}</p>
                                        <p className="text-gray-600">{edu.institution}</p>
                                        <p className="text-xs text-gray-500">{edu.year}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </aside>

                {/* Right Column (Summary & Experience) */}
                <main className="md:col-span-2">
                    {summary && (
                        <section className="mb-8">
                            <h3 className="text-xl font-bold text-gray-800 border-b-2 border-blue-500 pb-2 mb-4">Résumé professionnel</h3>
                            <p className="text-gray-700 leading-relaxed">{summary}</p>
                        </section>
                    )}

                    {experience && experience.length > 0 && (
                        <section>
                            <h3 className="text-xl font-bold text-gray-800 border-b-2 border-blue-500 pb-2 mb-4">Expérience professionnelle</h3>
                            <div className="space-y-6">
                                {experience.map((exp, index) => (
                                    <div key={index}>
                                        <div className="flex justify-between items-baseline">
                                            <h4 className="text-lg font-semibold text-gray-800">{exp.position}</h4>
                                            <p className="text-sm text-gray-500">{exp.startDate} - {exp.endDate}</p>
                                        </div>
                                        <p className="text-md text-blue-600 font-medium mb-2">{exp.company}</p>
                                        <ul className="list-disc list-inside text-gray-700 space-y-1 text-sm">
                                            {exp.responsibilities.split('\n').map((item, i) => item && <li key={i}>{item}</li>)}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </main>
            </div>
        </div>
    );
};

export default ModernTemplate;