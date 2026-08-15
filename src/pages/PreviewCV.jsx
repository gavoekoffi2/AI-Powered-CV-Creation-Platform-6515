import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import CVDocument from '../components/cv_templates/CVDocument';
import CoverLetterDocument from '../components/cv_templates/CoverLetterDocument';
import A4Page from '../components/ui/A4Page';
import { useCV } from '../contexts/CVContext';
import { useToast } from '../contexts/ToastContext';
import { printDocument } from '../utils/print';
import { downloadTextFile } from '../utils/files';
import { getCVFileName, getCVLabel } from '../utils/cv';
import { CV_PRICE_LABEL } from '../config/constants';

const { FiDownload, FiEdit, FiFileText, FiMail, FiPrinter, FiLock, FiArrowLeft } = FiIcons;

/**
 * Aperçu du CV — et de la lettre de motivation quand elle existe.
 *
 * Corrections :
 *  - l'aperçu n'était accessible que pour le CV « en cours » : impossible de
 *    revoir un CV depuis le tableau de bord ;
 *  - le conteneur A4 tronquait tout ce qui dépassait d'une page (voir A4Page) ;
 *  - le téléchargement n'existait tout simplement pas (`href="#"`).
 */
const PreviewCV = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { getCV, currentCV, hydrated } = useCV();

  const cv = useMemo(() => (id ? getCV(id) : currentCV), [id, getCV, currentCV]);
  const [doc, setDoc] = useState(searchParams.get('doc') === 'letter' ? 'letter' : 'cv');

  const letter = cv?.coverLetter ?? null;

  useEffect(() => {
    if (!letter && doc === 'letter') setDoc('cv');
  }, [letter, doc]);

  if (!hydrated && !cv) {
    return null;
  }

  if (!cv) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <SafeIcon icon={FiFileText} className="mb-4 h-16 w-16 text-gray-300" />
        <h1 className="mb-2 text-2xl font-bold text-gray-900">Aucun CV à afficher</h1>
        <p className="mb-6 text-gray-600">Ce CV n'existe plus, ou vous n'en avez pas encore créé.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/create-cv" className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700">
            Créer un CV
          </Link>
          <Link to="/dashboard" className="rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700 hover:bg-gray-50">
            Retour au tableau de bord
          </Link>
        </div>
      </div>
    );
  }

  const handlePrint = () => {
    if (!cv.isPaid) {
      navigate(`/payment?cv=${cv.id}`);
      return;
    }
    printDocument(getCVFileName(cv, doc === 'letter' ? 'lettre' : ''));
  };

  const handleDownloadLetterText = () => {
    if (!letter) return;
    const content = [letter.header?.author, '', letter.subject, '', letter.body].filter(Boolean).join('\n');
    downloadTextFile(`${getCVFileName(cv, 'lettre')}.txt`, content);
    toast.success('Lettre téléchargée au format texte.');
  };

  return (
    <div className="bg-gray-100 py-10">
      <div className="mx-auto max-w-5xl px-4">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-6 no-print">
          <Link to="/dashboard" className="mb-4 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600">
            <SafeIcon icon={FiArrowLeft} className="h-4 w-4" />
            Tableau de bord
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{cv.label || getCVLabel(cv)}</h1>
          <p className="mt-1 text-gray-600">
            {cv.isPaid
              ? 'CV débloqué : vous pouvez l’exporter en PDF autant de fois que nécessaire.'
              : `Vérifiez votre document, puis débloquez le téléchargement pour ${CV_PRICE_LABEL}.`}
          </p>
        </motion.div>

        {/* Sélecteur de document */}
        {letter && (
          <div className="mb-4 inline-flex rounded-lg bg-white p-1 shadow-sm no-print" role="tablist">
            {[
              { id: 'cv', label: 'CV', icon: FiFileText },
              { id: 'letter', label: 'Lettre de motivation', icon: FiMail },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={doc === tab.id}
                onClick={() => setDoc(tab.id)}
                className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                  doc === tab.id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <SafeIcon icon={tab.icon} className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="mb-8 flex flex-wrap gap-3 no-print">
          <button
            type="button"
            onClick={() => navigate(`/create-cv?edit=${cv.id}`)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-3 text-gray-700 transition-colors hover:bg-gray-50"
          >
            <SafeIcon icon={FiEdit} className="h-4 w-4" />
            Modifier
          </button>

          {cv.isPaid ? (
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-green-700"
            >
              <SafeIcon icon={FiPrinter} className="h-4 w-4" />
              Télécharger en PDF
            </button>
          ) : (
            <Link
              to={`/payment?cv=${cv.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
            >
              <SafeIcon icon={FiLock} className="h-4 w-4" />
              Débloquer le téléchargement ({CV_PRICE_LABEL})
            </Link>
          )}

          {letter && doc === 'letter' && (
            <button
              type="button"
              onClick={handleDownloadLetterText}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-3 text-gray-700 transition-colors hover:bg-gray-50"
            >
              <SafeIcon icon={FiDownload} className="h-4 w-4" />
              Copier la lettre (.txt)
            </button>
          )}
        </div>

        {cv.isPaid && (
          <p className="mb-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-800 no-print">
            Dans la fenêtre d'impression, choisissez « Enregistrer au format PDF » comme destination.
          </p>
        )}

        {/* Document — seule zone imprimée */}
        <div className="print-area">
          <A4Page>{doc === 'letter' ? <CoverLetterDocument letter={letter} /> : <CVDocument data={cv} />}</A4Page>
        </div>
      </div>
    </div>
  );
};

export default PreviewCV;
