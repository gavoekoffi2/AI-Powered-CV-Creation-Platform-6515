import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCV } from '../contexts/CVContext';
import ModernTemplate from '../components/cv_templates/ModernTemplate';
import ClassicTemplate from '../components/cv_templates/ClassicTemplate';
import CreativeTemplate from '../components/cv_templates/CreativeTemplate';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';
import { downloadCVAsPDF } from '../lib/pdfGenerator';

const { FiDownload, FiEdit, FiLoader } = FiIcons;

const PreviewCV = () => {
  const { cvData } = useCV();
  const navigate = useNavigate();
  const cvRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');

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

  const handleDirectDownload = async () => {
    if (!cvRef.current) return;
    setDownloading(true);
    setDownloadError('');
    try {
      const result = await downloadCVAsPDF(cvRef.current, cvData);
      if (!result.success) {
        setDownloadError('Erreur lors de la génération du PDF. Veuillez réessayer.');
      }
    } catch {
      setDownloadError('Erreur lors de la génération du PDF.');
    }
    setDownloading(false);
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
            <p className="text-gray-600">Voici à quoi ressemblera votre CV. Vous pouvez le modifier ou procéder au téléchargement.</p>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-4 mb-8">
            <button
                onClick={() => navigate('/create-cv')}
                className="flex items-center space-x-2 bg-white text-gray-700 border border-gray-300 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
                <SafeIcon icon={FiEdit} />
                <span>Modifier</span>
            </button>
            <button
                onClick={handleDirectDownload}
                disabled={downloading}
                className="flex items-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
                <SafeIcon icon={downloading ? FiLoader : FiDownload} className={downloading ? 'animate-spin' : ''} />
                <span>{downloading ? 'Génération...' : 'Télécharger PDF (gratuit)'}</span>
            </button>
            <button
                onClick={() => navigate('/payment')}
                className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
                <SafeIcon icon={FiDownload} />
                <span>Version Premium (500 FCFA)</span>
            </button>
        </div>

        {downloadError && (
          <div className="max-w-md mx-auto mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-center text-sm">
            {downloadError}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="shadow-2xl rounded-lg overflow-hidden bg-white"
        >
          <div ref={cvRef} style={{ width: '100%', minHeight: '800px' }}>
            {renderTemplate()}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PreviewCV;
