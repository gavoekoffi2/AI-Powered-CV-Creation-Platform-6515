// src/pages/UpdateCV.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import TemplateSelector from '../components/TemplateSelector';
import ModernTemplate from '../components/cv_templates/ModernTemplate';
import CreativeTemplate from '../components/cv_templates/CreativeTemplate';

// Dummy data for preview purposes until form is built
const dummyCVData = {
    personalInfo: {
        firstName: 'Jean',
        lastName: 'Dupont',
        title: 'Développeur Web Full-Stack',
        email: 'jean.dupont@email.com',
        phone: '06 12 34 56 78',
        address: '123 Rue de Paris, 75001 Paris',
        linkedin: 'linkedin.com/in/jeandupont',
        twitter: '@jeandupont'
    },
    summary: 'Développeur web passionné avec 5 ans d’expérience dans la création d’applications web robustes et évolutives. Compétent en React, Node.js et Python. Recherche de nouvelles opportunités pour mettre à profit mes compétences techniques et ma créativité.',
    experience: [
        {
            position: 'Développeur Senior',
            company: 'Tech Solutions Inc.',
            startDate: 'Jan 2021',
            endDate: 'Présent',
            responsibilities: 'Développement de nouvelles fonctionnalités.\nMaintenance de l’application principale.\nParticipation à la revue de code.'
        },
        {
            position: 'Développeur Junior',
            company: 'Web Agency SARL',
            startDate: 'Juin 2018',
            endDate: 'Déc 2020',
            responsibilities: 'Intégration de maquettes.\nDéveloppement de sites WordPress.\nSupport technique pour les clients.'
        }
    ],
    education: [
        {
            degree: 'Master en Informatique',
            institution: 'Université de Paris',
            year: '2018'
        }
    ],
    skills: [
        { name: 'React' },
        { name: 'Node.js' },
        { name: 'JavaScript' },
        { name: 'Python' },
        { name: 'SQL' },
        { name: 'Docker' },
    ]
};

const UpdateCV = () => {
    const [selectedTemplate, setSelectedTemplate] = useState('modern');

    const renderPreview = () => {
        switch (selectedTemplate) {
            case 'modern':
                return <ModernTemplate cvData={dummyCVData} />;
            case 'creative':
                return <CreativeTemplate cvData={dummyCVData} />;
            default:
                return <ModernTemplate cvData={dummyCVData} />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Mettez à jour votre CV</h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Choisissez un modèle et visualisez instantanément le résultat.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Left Column: Controls & Form */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white p-8 rounded-xl shadow-lg"
                    >
                        <TemplateSelector
                            selectedTemplate={selectedTemplate}
                            onSelectTemplate={setSelectedTemplate}
                        />
                        {/* CV Form will go here in a future step */}
                        <div className="mt-8 pt-8 border-t">
                            <h3 className="text-xl font-semibold text-gray-800 mb-4">Modifier les informations</h3>
                            <p className="text-gray-500 text-center py-10 border-2 border-dashed rounded-lg">
                                Le formulaire de modification du CV sera implémenté ici.
                            </p>
                        </div>
                    </motion.div>

                    {/* Right Column: Live Preview */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white p-4 rounded-xl shadow-lg"
                    >
                         <h3 className="text-center text-lg font-semibold text-gray-700 mb-4">Aperçu en direct</h3>
                        <div className="transform scale-90 origin-top">
                            {renderPreview()}
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default UpdateCV;