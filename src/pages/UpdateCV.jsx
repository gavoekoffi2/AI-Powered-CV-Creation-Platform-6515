import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import { useCV } from '../contexts/CVContext';

const { FiUpload, FiEdit, FiSave, FiPlus, FiTrash2, FiFileText } = FiIcons;

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const UpdateCV = () => {
    const [file, setFile] = useState(null);
    const [updateInstructions, setUpdateInstructions] = useState('');
    const [modifications, setModifications] = useState([]);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');
    // A CV already stored on the account can be updated without re-uploading it.
    const { cvData, selectCV } = useCV();
    const [step, setStep] = useState(cvData ? 2 : 1); // 1: Source, 2: Instructions, 3: Review
    const navigate = useNavigate();
    const timer = useRef(null);

    useEffect(() => () => clearTimeout(timer.current), []);

    const sourceLabel = cvData
        ? `${cvData.personalInfo?.firstName || ''} ${cvData.personalInfo?.lastName || ''}`.trim() || 'CV de votre compte'
        : file?.name;

    const handleFileUpload = (selectedFile) => {
        if (!selectedFile) return;

        if (selectedFile.type !== 'application/pdf') {
            setError('Seuls les fichiers PDF sont acceptés.');
            return;
        }
        if (selectedFile.size > MAX_FILE_SIZE) {
            setError('Le fichier ne doit pas dépasser 10 Mo.');
            return;
        }

        setError('');
        setFile(selectedFile);
        setStep(2);
    };

    const addModification = () => {
        setModifications([...modifications, { type: 'add', description: '' }]);
    };

    const updateModification = (index, field, value) => {
        const updated = modifications.map((mod, i) =>
            i === index ? { ...mod, [field]: value } : mod
        );
        setModifications(updated);
    };

    const removeModification = (index) => {
        setModifications(modifications.filter((_, i) => i !== index));
    };

    const handleUpdate = async () => {
        setProcessing(true);
        setError('');

        // Simulate AI processing, then hand the resulting draft to the editor so
        // the user can review it before generating and paying.
        timer.current = setTimeout(() => {
            const requestedChanges = [
                updateInstructions.trim(),
                ...modifications
                    .filter(mod => mod.description.trim())
                    .map(mod => `[${mod.type}] ${mod.description.trim()}`)
            ].filter(Boolean);

            const draft = {
                ...(cvData || {}),
                sourceFile: file?.name || cvData?.sourceFile,
                updateInstructions: requestedChanges,
                updatedAt: new Date().toISOString()
            };

            selectCV(draft);
            setProcessing(false);
            navigate('/create-cv');
        }, 3000);
    };

    const modificationTypes = [
        { value: 'add', label: 'Ajouter', color: 'text-green-600' },
        { value: 'update', label: 'Modifier', color: 'text-blue-600' },
        { value: 'remove', label: 'Supprimer', color: 'text-red-600' }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Mettre à jour votre CV</h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Téléchargez votre CV existant et laissez notre IA le moderniser selon vos nouvelles exigences.
                    </p>
                </motion.div>

                {/* Progress Indicator */}
                <div className="flex items-center justify-center mb-8">
                    <div className="flex items-center space-x-4">
                        {[1, 2, 3].map(num => (
                            <div key={num} className="flex items-center">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${step >= num ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-300 text-gray-400'}`}>
                                    {num}
                                </div>
                                {num < 3 && <div className={`w-16 h-1 mx-2 ${step > num ? 'bg-blue-600' : 'bg-gray-300'}`}></div>}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Step 1: File Upload */}
                {step === 1 && (
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-2xl shadow-xl p-8"
                    >
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Télécharger votre CV actuel</h2>
                        {error && (
                            <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
                                {error}
                            </div>
                        )}
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-gray-400 transition-colors">
                            <SafeIcon icon={FiUpload} className="w-16 h-16 text-gray-400 mx-auto mb-6" />
                            {file ? (
                                <div className="space-y-4">
                                    <p className="text-lg font-medium text-gray-900">{file.name}</p>
                                    <p className="text-gray-600">Fichier téléchargé avec succès</p>
                                    <button
                                        onClick={() => setStep(2)}
                                        className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                                    >
                                        Continuer
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <p className="text-xl text-gray-600 mb-4">Glissez-déposez votre CV ici ou</p>
                                    <label className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg cursor-pointer hover:bg-blue-700 transition-colors font-semibold">
                                        Parcourir les fichiers
                                        <input type="file" className="hidden" accept=".pdf" onChange={(e) => handleFileUpload(e.target.files[0])} />
                                    </label>
                                    <p className="text-sm text-gray-500 mt-4">Format accepté: PDF (Max: 10MB)</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}

                {/* Step 2: Update Instructions */}
                {step === 2 && (
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-2xl shadow-xl p-8"
                    >
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quelles modifications souhaitez-vous ?</h2>

                        {/* General Instructions */}
                        <div className="mb-8">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Instructions générales</label>
                            <textarea
                                value={updateInstructions}
                                onChange={(e) => setUpdateInstructions(e.target.value)}
                                rows="4"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Décrivez les changements que vous souhaitez apporter à votre CV. Par exemple: 'Ajouter ma nouvelle expérience chez ABC Company', 'Mettre à jour mes compétences en programmation', etc."
                            />
                        </div>

                        {/* Specific Modifications */}
                        <div className="mb-8">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">Modifications spécifiques</h3>
                                <button
                                    onClick={addModification}
                                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    <SafeIcon icon={FiPlus} className="w-4 h-4" />
                                    <span>Ajouter</span>
                                </button>
                            </div>

                            {modifications.length > 0 ? (
                                <div className="space-y-4">
                                    {modifications.map((mod, index) => (
                                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                                            <div className="flex items-center justify-between mb-3">
                                                <select
                                                    value={mod.type}
                                                    onChange={(e) => updateModification(index, 'type', e.target.value)}
                                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                >
                                                    {modificationTypes.map(type => (
                                                        <option key={type.value} value={type.value}>{type.label}</option>
                                                    ))}
                                                </select>
                                                <button onClick={() => removeModification(index)} className="text-red-600 hover:text-red-700">
                                                    <SafeIcon icon={FiTrash2} className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <textarea
                                                value={mod.description}
                                                onChange={(e) => updateModification(index, 'description', e.target.value)}
                                                rows="2"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                placeholder="Décrivez cette modification en détail..."
                                            />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
                                    <p>Aucune modification spécifique ajoutée</p>
                                    <p className="text-sm mt-2">Cliquez sur "Ajouter" pour commencer</p>
                                </div>
                            )}
                        </div>

                        {/* Navigation */}
                        <div className="flex justify-between">
                            <button onClick={() => setStep(1)} className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
                                Précédent
                            </button>
                            <button
                                onClick={() => setStep(3)}
                                disabled={!updateInstructions.trim() && modifications.length === 0}
                                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Réviser
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* Step 3: Review & Generate */}
                {step === 3 && (
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-2xl shadow-xl p-8"
                    >
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Révision des modifications</h2>
                        <div className="space-y-6 mb-8">
                            {/* Source Info */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h3 className="font-semibold text-gray-900 mb-2">CV source</h3>
                                <p className="text-gray-700 flex items-center space-x-2">
                                    <SafeIcon icon={FiFileText} className="w-4 h-4 text-gray-500" />
                                    <span>{sourceLabel || 'Non défini'}</span>
                                </p>
                            </div>
                            {/* General Instructions */}
                            {updateInstructions && (
                                <div className="bg-blue-50 rounded-lg p-4">
                                    <h3 className="font-semibold text-gray-900 mb-2">Instructions générales</h3>
                                    <p className="text-gray-700">{updateInstructions}</p>
                                </div>
                            )}
                             {/* Specific Modifications */}
                            {modifications.length > 0 && (
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-3">Modifications spécifiques</h3>
                                    <div className="space-y-3">
                                        {modifications.map((mod, index) => {
                                            const type = modificationTypes.find(t => t.value === mod.type);
                                            return (
                                                <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                                                    <span className={`px-2 py-1 rounded text-xs font-medium ${mod.type === 'add' ? 'bg-green-100 text-green-800' : mod.type === 'update' ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}`}>
                                                        {type?.label}
                                                    </span>
                                                    <p className="text-gray-700 flex-1">{mod.description}</p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* AI Processing Notice */}
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                            <div className="flex items-start space-x-3">
                                <SafeIcon icon={FiEdit} className="w-5 h-5 text-yellow-600 mt-0.5" />
                                <div>
                                    <p className="text-yellow-800 font-medium">Traitement IA</p>
                                    <p className="text-yellow-700 text-sm">
                                        Notre IA va analyser votre CV existant et appliquer les modifications demandées. Vous serez ensuite redirigé vers l'éditeur pour relire et valider le résultat avant génération.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Navigation */}
                        <div className="flex justify-between">
                            <button onClick={() => setStep(2)} className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
                                Modifier
                            </button>
                            <button
                                onClick={handleUpdate}
                                disabled={processing}
                                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center space-x-2"
                            >
                                {processing ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        <span>Traitement en cours...</span>
                                    </>
                                ) : (
                                    <>
                                        <SafeIcon icon={FiSave} className="w-5 h-5" />
                                        <span>Générer le CV mis à jour</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default UpdateCV;