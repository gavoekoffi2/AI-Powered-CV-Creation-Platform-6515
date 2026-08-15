import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import ReactECharts from 'echarts-for-react';
import * as api from '../api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { readJSON, writeJSON } from '../utils/storage';
import { downloadTextFile } from '../utils/files';
import { safeDate } from '../utils/cv';
import { CV_PRICE, SUPPORT_EMAIL } from '../config/constants';

const { FiUsers, FiFileText, FiDollarSign, FiTrendingUp, FiSettings, FiDownload, FiAlertTriangle } = FiIcons;

const SETTINGS_KEY = 'platform-settings';

const DEFAULT_SETTINGS = {
  price: CV_PRICE,
  contactEmail: SUPPORT_EMAIL,
  maintenance: false,
};

const formatDate = (value) => {
  const date = safeDate(value);
  return date ? new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(date) : '—';
};

const toCSV = (rows, headers) => {
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  return [headers.map((h) => escape(h.label)).join(';'), ...rows.map((row) => headers.map((h) => escape(h.get(row))).join(';'))].join(
    '\n'
  );
};

/**
 * Tableau de bord administrateur.
 *
 * ⚠️ Cette page n'était protégée que par `PrivateRoute` : n'importe quel compte
 * connecté pouvait l'ouvrir en tapant /admin. Elle passe désormais par
 * `AdminRoute` (voir App.jsx).
 *
 * Autres corrections :
 *  - la liste des utilisateurs était une liste de noms inventés, figée dans le
 *    code : elle affiche maintenant les comptes réellement enregistrés ;
 *  - les boutons « Exporter » et « Rapport » ne faisaient rien : ils produisent
 *    un vrai fichier CSV ;
 *  - le formulaire de paramètres n'enregistrait rien : les valeurs sont
 *    persistées et rechargées ;
 *  - les indicateurs de démonstration sont désormais signalés comme tels, au
 *    lieu d'être présentés comme des chiffres réels.
 */
const AdminDashboard = () => {
  const { token } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...readJSON(SETTINGS_KEY, {}) }));
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoadingUsers(true);
      const response = await api.listUsers(token);
      if (cancelled) return;
      if (response.success) setUsers(response.data.users);
      else toast.error(response.error || 'Chargement des comptes impossible.');
      setLoadingUsers(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [token, toast]);

  // Chiffres de démonstration : sans backend, la plateforme ne connaît que les
  // comptes de ce navigateur.
  const demoStats = useMemo(
    () => [
      { title: 'Comptes enregistrés', value: String(users.length), icon: FiUsers, color: 'bg-blue-500', real: true },
      { title: 'CV générés', value: '15 234', icon: FiFileText, color: 'bg-green-500', real: false },
      { title: 'Revenus (FCFA)', value: '7 617 000', icon: FiDollarSign, color: 'bg-purple-500', real: false },
      { title: 'Taux de conversion', value: '24,5 %', icon: FiTrendingUp, color: 'bg-orange-500', real: false },
    ],
    [users.length]
  );

  const revenueChartOption = {
    title: { text: 'Revenus mensuels (FCFA) — données de démonstration', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    grid: { left: 70, right: 20, top: 60, bottom: 40 },
    xAxis: { type: 'category', data: ['Oct', 'Nov', 'Déc', 'Jan'] },
    yAxis: { type: 'value' },
    series: [{ data: [4200000, 5800000, 6900000, 7617000], type: 'line', smooth: true, itemStyle: { color: '#3B82F6' } }],
  };

  const userChartOption = {
    title: { text: 'Nouveaux utilisateurs — données de démonstration', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    grid: { left: 50, right: 20, top: 60, bottom: 40 },
    xAxis: { type: 'category', data: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'] },
    yAxis: { type: 'value' },
    series: [{ data: [120, 200, 150, 180], type: 'bar', itemStyle: { color: '#10B981' } }],
  };

  const tabs = [
    { id: 'overview', label: "Vue d'ensemble", icon: FiTrendingUp },
    { id: 'users', label: 'Utilisateurs', icon: FiUsers },
    { id: 'payments', label: 'Paiements', icon: FiDollarSign },
    { id: 'settings', label: 'Paramètres', icon: FiSettings },
  ];

  // Historique de démonstration : les encaissements réels ne pourront être
  // listés ici qu'une fois un PSP branché côté serveur.
  const demoPayments = [
    { id: 1, user: 'Koffi Mensah', amount: '500 FCFA', method: 'MTN Money', date: '2024-01-15', status: 'Confirmé' },
    { id: 2, user: 'Ama Asante', amount: '500 FCFA', method: 'Orange Money', date: '2024-01-14', status: 'Confirmé' },
    { id: 3, user: 'Ibrahim Traoré', amount: '500 FCFA', method: 'Moov Money', date: '2024-01-14', status: 'En attente' },
    { id: 4, user: 'Fatou Diallo', amount: '1 500 FCFA', method: 'Carte bancaire', date: '2024-01-13', status: 'Confirmé' },
  ];

  const handleExportPayments = () => {
    const csv = toCSV(demoPayments, [
      { label: 'Utilisateur', get: (p) => p.user },
      { label: 'Montant', get: (p) => p.amount },
      { label: 'Méthode', get: (p) => p.method },
      { label: 'Date', get: (p) => p.date },
      { label: 'Statut', get: (p) => p.status },
    ]);
    downloadTextFile('paiements.csv', csv, { mimeType: 'text/csv;charset=utf-8', bom: true });
    toast.success('Rapport CSV téléchargé.');
  };

  const handleExportUsers = () => {
    if (users.length === 0) {
      toast.error('Aucun compte à exporter.');
      return;
    }
    const csv = toCSV(users, [
      { label: 'Nom', get: (u) => u.name },
      { label: 'Email', get: (u) => u.email },
      { label: 'Téléphone', get: (u) => u.phone },
      { label: 'Administrateur', get: (u) => (u.isAdmin ? 'oui' : 'non') },
      { label: 'Inscription', get: (u) => formatDate(u.createdAt) },
    ]);
    downloadTextFile('utilisateurs.csv', csv, { mimeType: 'text/csv;charset=utf-8', bom: true });
    toast.success('Export CSV téléchargé.');
  };

  const handleSaveSettings = (event) => {
    event.preventDefault();
    setSavingSettings(true);
    const saved = writeJSON(SETTINGS_KEY, settings);
    setSavingSettings(false);
    if (saved) toast.success('Paramètres enregistrés.');
    else toast.error("Les paramètres n'ont pas pu être enregistrés.");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.header initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Tableau de bord administrateur</h1>
          <p className="mt-2 text-gray-600">Pilotage de la plateforme CV Intelligence</p>
        </motion.header>

        <div className="mb-8 border-b border-gray-200">
          <nav className="-mb-px flex flex-wrap gap-x-8" role="tablist">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 border-b-2 px-1 py-2 text-sm font-medium ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                <SafeIcon icon={tab.icon} className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {demoStats.map((stat) => (
                <div key={stat.title} className="rounded-xl bg-white p-6 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                      <p className="mt-1 text-2xl font-bold text-gray-900">{stat.value}</p>
                      {!stat.real && <p className="mt-1 text-xs text-gray-400">Donnée de démonstration</p>}
                    </div>
                    <span className={`flex h-12 w-12 items-center justify-center rounded-lg ${stat.color}`}>
                      <SafeIcon icon={stat.icon} className="h-6 w-6 text-white" />
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <SafeIcon icon={FiAlertTriangle} className="mt-0.5 h-5 w-5 flex-shrink-0" />
              <p>
                Sans serveur, cette page ne voit que les comptes créés dans ce navigateur. Les graphiques et les
                indicateurs financiers sont des exemples destinés à la maquette.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="rounded-xl bg-white p-6 shadow-lg">
                <ReactECharts option={revenueChartOption} style={{ height: '300px' }} />
              </div>
              <div className="rounded-xl bg-white p-6 shadow-lg">
                <ReactECharts option={userChartOption} style={{ height: '300px' }} />
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'users' && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-white p-6 shadow-lg">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-gray-900">Comptes enregistrés ({users.length})</h2>
              <button
                type="button"
                onClick={handleExportUsers}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
              >
                <SafeIcon icon={FiDownload} className="h-4 w-4" />
                Exporter en CSV
              </button>
            </div>

            {loadingUsers ? (
              <p className="py-8 text-center text-gray-500">Chargement…</p>
            ) : users.length === 0 ? (
              <p className="py-8 text-center text-gray-500">Aucun compte enregistré.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <caption className="sr-only">Liste des comptes utilisateurs</caption>
                  <thead className="bg-gray-50">
                    <tr>
                      {['Utilisateur', 'Email', 'Téléphone', 'Inscription', 'Rôle'].map((header) => (
                        <th
                          key={header}
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">{user.name}</td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{user.email}</td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{user.phone || '—'}</td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{formatDate(user.createdAt)}</td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm">
                          <span
                            className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                              user.isAdmin ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {user.isAdmin ? 'Administrateur' : 'Utilisateur'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'payments' && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-white p-6 shadow-lg">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Historique des paiements</h2>
                <p className="mt-1 text-sm text-gray-500">Données de démonstration — en attente du branchement d'un prestataire de paiement.</p>
              </div>
              <button
                type="button"
                onClick={handleExportPayments}
                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-white transition-colors hover:bg-green-700"
              >
                <SafeIcon icon={FiDownload} className="h-4 w-4" />
                Rapport CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <caption className="sr-only">Historique des paiements</caption>
                <thead className="bg-gray-50">
                  <tr>
                    {['Utilisateur', 'Montant', 'Méthode', 'Date', 'Statut'].map((header) => (
                      <th
                        key={header}
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {demoPayments.map((payment) => (
                    <tr key={payment.id}>
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">{payment.user}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{payment.amount}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{payment.method}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{payment.date}</td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                            payment.status === 'Confirmé' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <form onSubmit={handleSaveSettings} className="max-w-xl space-y-6 rounded-xl bg-white p-6 shadow-lg">
              <h2 className="text-lg font-semibold text-gray-900">Paramètres de la plateforme</h2>

              <div>
                <label htmlFor="price" className="mb-2 block text-sm font-medium text-gray-700">
                  Prix du CV (FCFA)
                </label>
                <input
                  id="price"
                  type="number"
                  min="0"
                  step="50"
                  value={settings.price}
                  onChange={(event) => setSettings((prev) => ({ ...prev, price: Number(event.target.value) }))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="mb-2 block text-sm font-medium text-gray-700">
                  Email de contact
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={settings.contactEmail}
                  onChange={(event) => setSettings((prev) => ({ ...prev, contactEmail: event.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="maintenance"
                  type="checkbox"
                  checked={settings.maintenance}
                  onChange={(event) => setSettings((prev) => ({ ...prev, maintenance: event.target.checked }))}
                  className="h-4 w-4 rounded text-blue-600"
                />
                <label htmlFor="maintenance" className="text-gray-700">
                  Activer le mode maintenance
                </label>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="rounded-lg bg-blue-600 px-6 py-3 text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                {savingSettings ? 'Enregistrement…' : 'Enregistrer les paramètres'}
              </button>
            </form>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
