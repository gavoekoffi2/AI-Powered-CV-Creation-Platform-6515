import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCV } from '../contexts/CVContext';
import ModernTemplate from '../components/cv_templates/ModernTemplate';
import ClassicTemplate from '../components/cv_templates/ClassicTemplate';
import CreativeTemplate from '../components/cv_templates/CreativeTemplate';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiDownload, FiEdit } = FiIcons;

const PreviewCV = () => {
  const { cvData } = useCV();
  const navigate = useNavigate();

  if (!cvData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center">
        <h2 className="text-2xl font-bold mb-4">Aucune donnée de CV trouvée.</h2>
        <p className="mb-4">Veuillez d'abord créer votre CV.</p>
        <button onClick={() => navigate('/create-cv')} className="bg-blue-600 text-white px-6 py-2 rounded-lg">
          Créer un CV
        </button>
      </div>
    );
  }

  const renderTemplate = () => {
    switch (cvData.template) {
      case 'modern':
        return <ModernTemplate data={cvData} />;
      case 'classic':
        return <ClassicTemplate data={cvData} />;
      case 'creative':
        return <CreativeTemplate data={cvData} />;
      default:
        return <ModernTemplate data={cvData} />;
    }
  };

  return (
    <div className="bg-gray-100 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
        >
            <h1 className="text-3xl font-bold text-gray-800">Prévisualisation de votre CV</h1>
            <p className="text-gray-600">Voici à quoi ressemblera votre CV. Si tout est correct, vous pouvez procéder au paiement pour le télécharger.</p>
        </motion.div>

        <div className="flex justify-center space-x-4 mb-8">
            <button 
                onClick={() => navigate('/create-cv')}
                className="flex items-center space-x-2 bg-white text-gray-700 border border-gray-300 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
                <SafeIcon icon={FiEdit} />
                <span>Modifier</span>
            </button>
            <button 
                onClick={() => navigate('/payment')}
                className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
                <SafeIcon icon={FiDownload} />
                <span>Procéder au paiement (500 FCFA)</span>
            </button>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="shadow-2xl rounded-lg overflow-hidden"
        >
          {/* A4 Aspect Ratio Container */}
          <div style={{ width: '100%', paddingBottom: '141.42%', position: 'relative' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
              {renderTemplate()}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PreviewCV;