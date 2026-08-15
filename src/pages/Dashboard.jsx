import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { useAuth } from '../contexts/AuthContext';
import { useCV } from '../contexts/CVContext';
import { useToast } from '../contexts/ToastContext';
import { getCVLabel, getCompleteness, safeDate } from '../utils/cv';
import { CV_PRICE_LABEL } from '../config/constants';

const {
  FiFileText, FiTrendingUp, FiDownload, FiEdit, FiTrash2, FiPlus, FiUser, FiCalendar,
  FiCheckCircle, FiEye, FiCopy, FiMail, FiTarget,
} = FiIcons;

const formatDate = (value) => {
  const date = safeDate(value);
  // `format(new Date(cv.createdAt))` lançait une RangeError sur une date
  // manquante ou corrompue, ce qui suffisait à faire disparaître tout le
  // tableau de bord.
  return date ? new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(date) : '—';
};

const QUICK_ACTIONS = [
  { to: '/create-cv', icon: FiPlus, color: 'text-blue-600 hover:border-blue-500 hover:bg-blue-50', title: 'Créer un CV', description: 'Nouveau CV guidé' },
  { to: '/analyze-cv', icon: FiTrendingUp, color: 'text-green-600 hover:border-green-500 hover:bg-green-50', title: 'Analyser un CV', description: 'Diagnostic gratuit' },
  { to: '/update-cv', icon: FiEdit, color: 'text-purple-600 hover:border-purple-500 hover:bg-purple-50', title: 'Mettre à jour', description: 'Nouvelle version' },
  { to: '/adapt-cv', icon: FiTarget, color: 'text-orange-600 hover:border-orange-500 hover:bg-orange-50', title: 'Adapter à une offre', description: 'CV + lettre de motivation' },
];

/**
 * Tableau de bord.
 *
 * Corrections :
 *  - statistiques inventées (« Score moyen 85/100 », « Analyses 12 ») remplacées
 *    par des valeurs calculées ;
 *  - le bouton « Modifier » en forme de crayon ne faisait rien du tout
 *    (`onClick={(e) => e.stopPropagation()}`), et le lien « Modifier » de
 *    l'aperçu renvoyait vers l'import d'un PDF au lieu d'ouvrir le CV ;
 *  - le téléchargement produisait un lien mort (`href="#"`) ;
 *  - boutons en icône seule sans intitulé accessible.
 */
const Dashboard = () => {
  const { user } = useAuth();
  const { cvs, deleteCV, duplicateCV, analysisResult } = useCV();
  const toast = useToast();
  const navigate = useNavigate();

  const [selectedId, setSelectedId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const selectedCV = useMemo(
    () => cvs.find((cv) => cv.id === selectedId) ?? cvs[0] ?? null,
    [cvs, selectedId]
  );

  const stats = useMemo(() => {
    const paid = cvs.filter((cv) => cv.isPaid).length;
    const averageCompleteness = cvs.length
      ? Math.round(cvs.reduce((total, cv) => total + getCompleteness(cv), 0) / cvs.length)
      : 0;
    const letters = cvs.filter((cv) => cv.coverLetter).length;

    return [
      { title: 'CV créés', value: cvs.length, icon: FiFileText, color: 'bg-blue-500' },
      { title: 'CV débloqués', value: paid, icon: FiCheckCircle, color: 'bg-green-500' },
      { title: 'Complétude moyenne', value: `${averageCompleteness} %`, icon: FiTrendingUp, color: 'bg-purple-500' },
      { title: 'Lettres générées', value: letters, icon: FiMail, color: 'bg-orange-500' },
    ];
  }, [cvs]);

  const handleDelete = () => {
    if (!pendingDelete) return;
    deleteCV(pendingDelete.id);
    if (selectedId === pendingDelete.id) setSelectedId(null);
    toast.success('CV supprimé.');
    setPendingDelete(null);
  };

  const handleDuplicate = (cv) => {
    const copy = duplicateCV(cv.id);
    if (copy) {
      setSelectedId(copy.id);
      toast.success('Copie créée : modifiez-la sans toucher à l’original.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.header
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Bienvenue, {user?.name?.split(' ')[0] || 'à vous'}</h1>
            <p className="mt-1 text-gray-600">Gérez vos CV, vos lettres et vos téléchargements.</p>
          </div>
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50"
          >
            <SafeIcon icon={FiUser} className="h-4 w-4" />
            Mon profil
          </Link>
        </motion.header>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4"
        >
          {stats.map((stat) => (
            <div key={stat.title} className="rounded-xl bg-white p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <span className={`flex h-12 w-12 items-center justify-center rounded-lg ${stat.color}`}>
                  <SafeIcon icon={stat.icon} className="h-6 w-6 text-white" />
                </span>
              </div>
            </div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Liste des CV */}
          <motion.section
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-xl bg-white p-6 shadow-lg lg:col-span-2"
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Mes CV</h2>
              <Link
                to="/create-cv"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
              >
                <SafeIcon icon={FiPlus} className="h-4 w-4" />
                Nouveau CV
              </Link>
            </div>

            {cvs.length > 0 ? (
              <ul className="space-y-4">
                {cvs.map((cv) => {
                  const isSelected = selectedCV?.id === cv.id;
                  const label = cv.label || getCVLabel(cv);
                  return (
                    <li
                      key={cv.id}
                      className={`rounded-lg border p-4 transition-colors ${
                        isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedId(cv.id)}
                          className="min-w-0 flex-1 text-left"
                          aria-label={`Sélectionner le CV ${label}`}
                        >
                          <h3 className="truncate font-semibold text-gray-900">{label}</h3>
                          <p className="truncate text-sm text-gray-600">{cv.personalInfo?.title || 'Poste non renseigné'}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <SafeIcon icon={FiCalendar} className="h-3 w-3" />
                              {formatDate(cv.updatedAt || cv.createdAt)}
                            </span>
                            <span
                              className={`rounded-full px-2 py-1 ${
                                cv.isPaid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                              }`}
                            >
                              {cv.isPaid ? 'Débloqué' : 'Aperçu gratuit'}
                            </span>
                            <span>{getCompleteness(cv)} % complété</span>
                            {cv.coverLetter && (
                              <span className="flex items-center gap-1 text-blue-700">
                                <SafeIcon icon={FiMail} className="h-3 w-3" />
                                Lettre incluse
                              </span>
                            )}
                          </div>
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => navigate(`/preview-cv/${cv.id}`)}
                            title="Prévisualiser"
                            aria-label={`Prévisualiser ${label}`}
                            className="rounded p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-blue-600"
                          >
                            <SafeIcon icon={FiEye} className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/create-cv?edit=${cv.id}`)}
                            title="Modifier"
                            aria-label={`Modifier ${label}`}
                            className="rounded p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-blue-600"
                          >
                            <SafeIcon icon={FiEdit} className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(cv)}
                            title="Dupliquer"
                            aria-label={`Dupliquer ${label}`}
                            className="rounded p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-indigo-600"
                          >
                            <SafeIcon icon={FiCopy} className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(cv)}
                            title="Supprimer"
                            aria-label={`Supprimer ${label}`}
                            className="rounded p-2 text-gray-600 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <SafeIcon icon={FiTrash2} className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="py-12 text-center">
                <SafeIcon icon={FiFileText} className="mx-auto mb-4 h-16 w-16 text-gray-300" />
                <p className="mb-4 text-gray-600">Aucun CV pour le moment.</p>
                <Link
                  to="/create-cv"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-white transition-colors hover:bg-blue-700"
                >
                  <SafeIcon icon={FiPlus} className="h-4 w-4" />
                  Créer mon premier CV
                </Link>
              </div>
            )}
          </motion.section>

          {/* Aperçu */}
          <motion.aside
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-xl bg-white p-6 shadow-lg"
          >
            <h2 className="mb-6 text-xl font-bold text-gray-900">Aperçu</h2>
            {selectedCV ? (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-blue-600 to-indigo-600">
                    {selectedCV.personalInfo?.photo ? (
                      <img src={selectedCV.personalInfo.photo} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <SafeIcon icon={FiUser} className="h-10 w-10 text-white" />
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{getCVLabel(selectedCV)}</h3>
                  <p className="font-medium text-blue-600">{selectedCV.personalInfo?.title}</p>
                </div>

                {selectedCV.summary && (
                  <div>
                    <h4 className="mb-2 font-semibold text-gray-900">Résumé</h4>
                    <p className="line-clamp-4 text-sm text-gray-600">{selectedCV.summary}</p>
                  </div>
                )}

                {selectedCV.experience?.length > 0 && (
                  <div>
                    <h4 className="mb-2 font-semibold text-gray-900">Expériences ({selectedCV.experience.length})</h4>
                    <ul className="space-y-2">
                      {selectedCV.experience.slice(0, 2).map((exp, index) => (
                        <li key={index} className="text-sm">
                          <p className="font-medium text-gray-900">{exp.position}</p>
                          <p className="text-gray-600">{exp.company}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedCV.skills?.length > 0 && (
                  <div>
                    <h4 className="mb-2 font-semibold text-gray-900">Compétences ({selectedCV.skills.length})</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedCV.skills.slice(0, 6).map((skill, index) => (
                        <span key={index} className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  {selectedCV.isPaid ? (
                    <Link
                      to={`/preview-cv/${selectedCV.id}`}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 py-3 font-medium text-white transition-colors hover:bg-green-700"
                    >
                      <SafeIcon icon={FiDownload} className="h-4 w-4" />
                      Télécharger le PDF
                    </Link>
                  ) : (
                    <Link
                      to={`/payment?cv=${selectedCV.id}`}
                      className="block w-full rounded-lg bg-blue-600 py-3 text-center font-medium text-white transition-colors hover:bg-blue-700"
                    >
                      Débloquer ({CV_PRICE_LABEL})
                    </Link>
                  )}
                  <Link
                    to={`/create-cv?edit=${selectedCV.id}`}
                    className="block w-full rounded-lg border border-blue-600 py-3 text-center font-medium text-blue-600 transition-colors hover:bg-blue-50"
                  >
                    Modifier ce CV
                  </Link>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center">
                <SafeIcon icon={FiFileText} className="mx-auto mb-4 h-16 w-16 text-gray-300" />
                <p className="text-gray-600">Sélectionnez un CV pour l'aperçu.</p>
              </div>
            )}
          </motion.aside>
        </div>

        {analysisResult && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 rounded-xl bg-white p-6 shadow-lg"
          >
            <h2 className="mb-4 text-xl font-bold text-gray-900">Dernière analyse</h2>
            <div className="flex flex-wrap items-center gap-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">{analysisResult.score}/100</p>
                <p className="text-sm text-gray-600">Score global</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-indigo-600">{analysisResult.atsCompatibility}%</p>
                <p className="text-sm text-gray-600">Compatibilité ATS</p>
              </div>
              <Link to="/analyze-cv" className="text-blue-600 underline underline-offset-2 hover:text-blue-700">
                Voir le détail
              </Link>
            </div>
          </motion.section>
        )}

        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 rounded-xl bg-white p-6 shadow-lg"
        >
          <h2 className="mb-6 text-xl font-bold text-gray-900">Actions rapides</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {QUICK_ACTIONS.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className={`flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition-colors ${action.color}`}
              >
                <SafeIcon icon={action.icon} className="h-8 w-8" />
                <span>
                  <span className="block font-medium text-gray-900">{action.title}</span>
                  <span className="block text-sm text-gray-600">{action.description}</span>
                </span>
              </Link>
            ))}
          </div>
        </motion.section>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Supprimer ce CV ?"
        description={
          pendingDelete?.isPaid
            ? 'Ce CV a été débloqué : sa suppression est définitive et le téléchargement ne sera plus possible.'
            : 'Cette action est définitive.'
        }
        confirmLabel="Supprimer"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};

export default Dashboard;
