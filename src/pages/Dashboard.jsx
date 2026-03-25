import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import { useAuth } from '../contexts/AuthContext';
import { useCV } from '../contexts/CVContext';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import ModernTemplate from '../components/cv_templates/ModernTemplate';
import ClassicTemplate from '../components/cv_templates/ClassicTemplate';
import CreativeTemplate from '../components/cv_templates/CreativeTemplate';
import { downloadCVAsPDF } from '../lib/pdfGenerator';

const { FiFileText, FiTrendingUp, FiDownload, FiEdit, FiTrash2, FiPlus, FiUser, FiCalendar, FiStar, FiEye, FiLogOut, FiLoader } = FiIcons;

const Dashboard = () => {
    const { user, logout } = useAuth();
    const { cvHistory, deleteCV, setCvData } = useCV();
    const [selectedCV, setSelectedCV] = useState(null);
    const [downloading, setDownloading] = useState(false);
    const navigate = useNavigate();
    const cvRef = useRef(null);

    const paidCount = cvHistory.filter(cv => cv.isPaid).length;
    const stats = [
        { title: 'CV créés', value: cvHistory.length, icon: FiFileText, color: 'bg-blue-500' },
        { title: 'Téléchargements', value: paidCount, icon: FiDownload, color: 'bg-green-500' },
        { title: 'Score moyen', value: cvHistory.length > 0 ? '85/100' : '-', icon: FiTrendingUp, color: 'bg-purple-500' },
        { title: 'Analyses', value: cvHistory.length > 0 ? cvHistory.length : '0', icon: FiStar, color: 'bg-orange-500' }
    ];

    const handleDownload = async (cv) => {
        if (!cvRef.current) return;
        setDownloading(true);
        setSelectedCV(cv);
        // Wait for render
        setTimeout(async () => {
            try {
                await downloadCVAsPDF(cvRef.current, cv);
            } catch (err) {
                console.error('Erreur PDF:', err);
            }
            setDownloading(false);
        }, 500);
    };

    const handleDelete = (cvId) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer ce CV ?')) {
            deleteCV(cvId);
            if (selectedCV?.id === cvId) {
                setSelectedCV(null);
            }
        }
    };

    const handleEdit = (cv) => {
        setCvData(cv);
        navigate('/create-cv');
    };

    const handleLogout = () => {
        logout();
        navigate('/auth');
    };

    const renderTemplate = (cv) => {
        if (!cv) return null;
        switch (cv.template) {
            case 'modern': return <ModernTemplate data={cv} />;
            case 'classic': return <ClassicTemplate data={cv} />;
            case 'creative': return <CreativeTemplate data={cv} />;
            default: return <ModernTemplate data={cv} />;
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
            {/* Hidden CV for PDF generation */}
            {selectedCV && (
                <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
                    <div ref={cvRef} style={{ width: '794px', minHeight: '1123px', background: 'white' }}>
                        {renderTemplate(selectedCV)}
                    </div>
                </div>
            )}

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 flex justify-between items-center"
                >
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Bienvenue, {user?.name}</h1>
                        <p className="text-gray-600 mt-2">Gérez vos CV et suivez vos performances</p>
                    </div>
                    <div className="flex items-center space-x-4">
                        <Link to="/profile" className="p-2 text-gray-600 hover:text-blue-600 transition-colors" title="Mon profil">
                            <SafeIcon icon={FiUser} className="w-6 h-6" />
                        </Link>
                        <button onClick={handleLogout} className="p-2 text-gray-600 hover:text-red-600 transition-colors" title="Déconnexion">
                            <SafeIcon icon={FiLogOut} className="w-6 h-6" />
                        </button>
                    </div>
                </motion.div>

                {/* Stats */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
                >
                    {stats.map((stat, index) => (
                        <div key={index} className="bg-white rounded-xl shadow-lg p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-600 text-sm font-medium">{stat.title}</p>
                                    <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                                </div>
                                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                                    <SafeIcon icon={stat.icon} className="w-6 h-6 text-white" />
                                </div>
                            </div>
                        </div>
                    ))}
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* CV List */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900">Mes CV</h2>
                            <Link to="/create-cv" className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                                <SafeIcon icon={FiPlus} className="w-4 h-4" />
                                <span>Nouveau CV</span>
                            </Link>
                        </div>

                        {cvHistory.length > 0 ? (
                            <div className="space-y-4">
                                {cvHistory.map((cv) => (
                                    <div
                                        key={cv.id}
                                        className={`border rounded-lg p-4 cursor-pointer transition-colors ${selectedCV?.id === cv.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                                        onClick={() => setSelectedCV(cv)}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-gray-900">{cv.personalInfo?.firstName} {cv.personalInfo?.lastName}</h3>
                                                <p className="text-sm text-gray-600">{cv.personalInfo?.title}</p>
                                                <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                                                    <div className="flex items-center space-x-1">
                                                        <SafeIcon icon={FiCalendar} className="w-3 h-3" />
                                                        <span>{format(new Date(cv.createdAt), 'dd MMM yyyy', { locale: fr })}</span>
                                                    </div>
                                                    <span className={`px-2 py-1 rounded-full text-xs ${cv.isPaid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                        {cv.isPaid ? 'Téléchargé' : 'En attente'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <button onClick={(e) => { e.stopPropagation(); setSelectedCV(cv); }} className="p-2 text-gray-600 hover:text-blue-600 transition-colors" title="Aperçu">
                                                    <SafeIcon icon={FiEye} className="w-4 h-4" />
                                                </button>
                                                <button onClick={(e) => { e.stopPropagation(); handleDownload(cv); }} className="p-2 text-gray-600 hover:text-green-600 transition-colors" title="Télécharger PDF" disabled={downloading}>
                                                    <SafeIcon icon={downloading ? FiLoader : FiDownload} className={`w-4 h-4 ${downloading ? 'animate-spin' : ''}`} />
                                                </button>
                                                <button onClick={(e) => { e.stopPropagation(); handleEdit(cv); }} className="p-2 text-gray-600 hover:text-blue-600 transition-colors" title="Modifier">
                                                    <SafeIcon icon={FiEdit} className="w-4 h-4" />
                                                </button>
                                                <button onClick={(e) => { e.stopPropagation(); handleDelete(cv.id); }} className="p-2 text-gray-600 hover:text-red-600 transition-colors" title="Supprimer">
                                                    <SafeIcon icon={FiTrash2} className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <SafeIcon icon={FiFileText} className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-600 mb-4">Aucun CV créé pour le moment</p>
                                <Link to="/create-cv" className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                                    <SafeIcon icon={FiPlus} className="w-4 h-4" />
                                    <span>Créer mon premier CV</span>
                                </Link>
                            </div>
                        )}
                    </motion.div>

                    {/* CV Preview */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white rounded-xl shadow-lg p-6"
                    >
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Aperçu</h2>
                        {selectedCV ? (
                            <div className="space-y-6">
                                <div className="text-center">
                                    <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                        {selectedCV.personalInfo?.photo ? (
                                            <img src={selectedCV.personalInfo.photo} alt="Photo" className="w-full h-full rounded-full object-cover" />
                                        ) : (
                                            <SafeIcon icon={FiUser} className="w-10 h-10 text-white" />
                                        )}
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900">{selectedCV.personalInfo?.firstName} {selectedCV.personalInfo?.lastName}</h3>
                                    <p className="text-blue-600 font-medium">{selectedCV.personalInfo?.title}</p>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="font-semibold text-gray-900 mb-2">Résumé professionnel</h4>
                                        <p className="text-sm text-gray-600">{selectedCV.summary || 'Aucun résumé'}</p>
                                    </div>
                                    {selectedCV.experience && selectedCV.experience.length > 0 && (
                                        <div>
                                            <h4 className="font-semibold text-gray-900 mb-2">Expériences ({selectedCV.experience.length})</h4>
                                            <div className="space-y-2">
                                                {selectedCV.experience.slice(0, 2).map((exp, index) => (
                                                    <div key={index} className="text-sm">
                                                        <p className="font-medium text-gray-900">{exp.position}</p>
                                                        <p className="text-gray-600">{exp.company}</p>
                                                    </div>
                                                ))}
                                                {selectedCV.experience.length > 2 && <p className="text-xs text-gray-500">+{selectedCV.experience.length - 2} autres expériences</p>}
                                            </div>
                                        </div>
                                    )}
                                     {selectedCV.skills && selectedCV.skills.length > 0 && (
                                        <div>
                                            <h4 className="font-semibold text-gray-900 mb-2">Compétences ({selectedCV.skills.length})</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {selectedCV.skills.slice(0, 6).map((skill, index) => (
                                                    <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">{skill.name}</span>
                                                ))}
                                                {selectedCV.skills.length > 6 && <span className="text-xs text-gray-500">+{selectedCV.skills.length - 6} autres</span>}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <button onClick={() => handleDownload(selectedCV)} disabled={downloading} className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50">
                                        <SafeIcon icon={downloading ? FiLoader : FiDownload} className={`w-4 h-4 ${downloading ? 'animate-spin' : ''}`} />
                                        <span>{downloading ? 'Génération...' : 'Télécharger PDF'}</span>
                                    </button>
                                    <button onClick={() => handleEdit(selectedCV)} className="w-full border border-blue-600 text-blue-600 py-3 rounded-lg font-medium hover:bg-blue-50 transition-colors text-center block">
                                        Modifier
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <SafeIcon icon={FiFileText} className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-600">Sélectionnez un CV pour voir l'aperçu</p>
                            </div>
                        )}
                    </motion.div>
                </div>

                {/* Quick Actions */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="mt-8 bg-white rounded-xl shadow-lg p-6"
                >
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Actions rapides</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Link to="/create-cv" className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors">
                            <SafeIcon icon={FiPlus} className="w-8 h-8 text-blue-600" />
                            <div>
                                <p className="font-medium text-gray-900">Créer un CV</p>
                                <p className="text-sm text-gray-600">Nouveau CV avec IA</p>
                            </div>
                        </Link>
                        <Link to="/analyze-cv" className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors">
                            <SafeIcon icon={FiTrendingUp} className="w-8 h-8 text-green-600" />
                            <div>
                                <p className="font-medium text-gray-900">Analyser un CV</p>
                                <p className="text-sm text-gray-600">Évaluation IA gratuite</p>
                            </div>
                        </Link>
                        <Link to="/update-cv" className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors">
                            <SafeIcon icon={FiEdit} className="w-8 h-8 text-purple-600" />
                            <div>
                                <p className="font-medium text-gray-900">Mettre à jour</p>
                                <p className="text-sm text-gray-600">Modifier un CV existant</p>
                            </div>
                        </Link>
                         <Link to="/adapt-cv" className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors">
                            <SafeIcon icon={FiStar} className="w-8 h-8 text-orange-600" />
                            <div>
                                <p className="font-medium text-gray-900">Adapter CV</p>
                                <p className="text-sm text-gray-600">Optimiser pour un poste</p>
                            </div>
                        </Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
