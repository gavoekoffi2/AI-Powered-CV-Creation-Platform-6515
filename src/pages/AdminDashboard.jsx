import React, { useState } from 'react';
import { motion } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import ReactECharts from 'echarts-for-react';

const { FiUsers, FiFileText, FiDollarSign, FiTrendingUp, FiSettings, FiDownload, FiEye, FiEdit } = FiIcons;

/**
 * Builds a CSV file from a list of rows and hands it to the browser.
 * Values are quoted and internal quotes doubled, so a comma or a quote in the
 * data cannot break the column layout.
 */
const downloadCsv = (filename, columns, rows) => {
    const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const csv = [
        columns.map(col => escape(col.label)).join(','),
        ...rows.map(row => columns.map(col => escape(row[col.key])).join(','))
    ].join('\n');

    // The BOM makes Excel open UTF-8 accents correctly.
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [settings, setSettings] = useState({
        price: '500',
        contactEmail: 'contact@cvintelligence.tg',
        maintenance: false
    });

    // Mock data
    const stats = [
        { title: 'Utilisateurs totaux', value: '2,847', change: '+12%', icon: FiUsers, color: 'bg-blue-500' },
        { title: 'CV générés', value: '15,234', change: '+8%', icon: FiFileText, color: 'bg-green-500' },
        { title: 'Revenus (FCFA)', value: '7,617,000', change: '+15%', icon: FiDollarSign, color: 'bg-purple-500' },
        { title: 'Taux de conversion', value: '24.5%', change: '+3%', icon: FiTrendingUp, color: 'bg-orange-500' }
    ];

    const recentUsers = [
        { id: 1, name: 'Koffi Mensah', email: 'koffi@example.com', date: '2024-01-15', cvCount: 3 },
        { id: 2, name: 'Ama Asante', email: 'ama@example.com', date: '2024-01-14', cvCount: 1 },
        { id: 3, name: 'Ibrahim Traore', email: 'ibrahim@example.com', date: '2024-01-14', cvCount: 2 },
        { id: 4, name: 'Fatou Diallo', email: 'fatou@example.com', date: '2024-01-13', cvCount: 4 }
    ];

    const recentPayments = [
        { id: 1, user: 'Koffi Mensah', amount: '500 FCFA', method: 'MTN Money', date: '2024-01-15', status: 'Confirmé' },
        { id: 2, user: 'Ama Asante', amount: '500 FCFA', method: 'Orange Money', date: '2024-01-14', status: 'Confirmé' },
        { id: 3, user: 'Ibrahim Traore', amount: '500 FCFA', method: 'Moov Money', date: '2024-01-14', status: 'En attente' },
        { id: 4, user: 'Fatou Diallo', amount: '1500 FCFA', method: 'Carte bancaire', date: '2024-01-13', status: 'Confirmé' }
    ];

    // Chart options
    const revenueChartOption = {
        title: { text: 'Revenus mensuels (FCFA)' },
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: ['Oct', 'Nov', 'Déc', 'Jan'] },
        yAxis: { type: 'value' },
        series: [{ data: [4200000, 5800000, 6900000, 7617000], type: 'line', smooth: true, itemStyle: { color: '#3B82F6' } }]
    };

    const userChartOption = {
        title: { text: 'Nouveaux utilisateurs' },
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'] },
        yAxis: { type: 'value' },
        series: [{ data: [120, 200, 150, 180], type: 'bar', itemStyle: { color: '#10B981' } }]
    };

    const tabs = [
        { id: 'overview', label: 'Vue d\'ensemble', icon: FiTrendingUp },
        { id: 'users', label: 'Utilisateurs', icon: FiUsers },
        { id: 'payments', label: 'Paiements', icon: FiDollarSign },
        { id: 'settings', label: 'Paramètres', icon: FiSettings }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl font-bold text-gray-900">Tableau de bord Administrateur</h1>
                    <p className="text-gray-600 mt-2">Gérez votre plateforme CV Intelligence</p>
                </motion.div>

                {/* Never let an administrator mistake placeholder figures for
                    real business metrics. */}
                <div className="mb-8 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg">
                    <strong className="font-semibold">Données de démonstration.</strong>{' '}
                    Les chiffres, utilisateurs et paiements affichés sur cette page sont fictifs :
                    ils seront remplacés par les données réelles une fois le backend connecté.
                </div>

                {/* Tabs */}
                <div className="mb-8">
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex space-x-8">
                            {tabs.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                                        activeTab === tab.id
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                                >
                                    <SafeIcon icon={tab.icon} className="w-4 h-4" />
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-8"
                    >
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {stats.map((stat, index) => (
                                <div key={index} className="bg-white rounded-xl shadow-lg p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-gray-600 text-sm font-medium">{stat.title}</p>
                                            <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                                            <p className="text-green-600 text-sm font-medium mt-1">{stat.change}</p>
                                        </div>
                                        <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                                            <SafeIcon icon={stat.icon} className="w-6 h-6 text-white" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Charts */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <ReactECharts option={revenueChartOption} style={{ height: '300px' }} />
                            </div>
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <ReactECharts option={userChartOption} style={{ height: '300px' }} />
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Utilisateurs récents</h3>
                                <div className="space-y-3">
                                    {recentUsers.map(user => (
                                        <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                            <div>
                                                <p className="font-medium text-gray-900">{user.name}</p>
                                                <p className="text-sm text-gray-600">{user.email}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm text-gray-900">{user.cvCount} CV</p>
                                                <p className="text-xs text-gray-500">{user.date}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Paiements récents</h3>
                                <div className="space-y-3">
                                    {recentPayments.map(payment => (
                                        <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                            <div>
                                                <p className="font-medium text-gray-900">{payment.user}</p>
                                                <p className="text-sm text-gray-600">{payment.method}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-medium text-gray-900">{payment.amount}</p>
                                                <span className={`inline-block px-2 py-1 rounded-full text-xs ${payment.status === 'Confirmé' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                    {payment.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
                
                {/* Users Tab */}
                {activeTab === 'users' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-xl shadow-lg p-6"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-gray-900">Gestion des utilisateurs</h3>
                            <button
                                onClick={() => downloadCsv('utilisateurs.csv', [
                                    { key: 'name', label: 'Nom' },
                                    { key: 'email', label: 'Email' },
                                    { key: 'date', label: "Date d'inscription" },
                                    { key: 'cvCount', label: 'CV créés' }
                                ], recentUsers)}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Exporter
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Utilisateur</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date d'inscription</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CV créés</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {recentUsers.map(user => (
                                        <tr key={user.id}>
                                            <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-medium text-gray-900">{user.name}</div></td>
                                            <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm text-gray-900">{user.email}</div></td>
                                            <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm text-gray-900">{user.date}</div></td>
                                            <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm text-gray-900">{user.cvCount}</div></td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                                <button className="text-blue-600 hover:text-blue-900"><SafeIcon icon={FiEye} className="w-4 h-4" /></button>
                                                <button className="text-green-600 hover:text-green-900"><SafeIcon icon={FiEdit} className="w-4 h-4" /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}

                {/* Payments Tab */}
                {activeTab === 'payments' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-xl shadow-lg p-6"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-gray-900">Gestion des paiements</h3>
                            <button
                                onClick={() => downloadCsv('paiements.csv', [
                                    { key: 'user', label: 'Utilisateur' },
                                    { key: 'amount', label: 'Montant' },
                                    { key: 'method', label: 'Méthode' },
                                    { key: 'date', label: 'Date' },
                                    { key: 'status', label: 'Statut' }
                                ], recentPayments)}
                                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                            >
                                <SafeIcon icon={FiDownload} className="w-4 h-4" />
                                <span>Rapport</span>
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Utilisateur</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Montant</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Méthode</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {recentPayments.map(payment => (
                                        <tr key={payment.id}>
                                            <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-medium text-gray-900">{payment.user}</div></td>
                                            <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm text-gray-900">{payment.amount}</div></td>
                                            <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm text-gray-900">{payment.method}</div></td>
                                            <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm text-gray-900">{payment.date}</div></td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${payment.status === 'Confirmé' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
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

                {/* Settings Tab */}
                 {activeTab === 'settings' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-6">Paramètres de la plateforme</h3>
                            <div className="space-y-6">
                                <div>
                                    <label htmlFor="cv-price" className="block text-sm font-medium text-gray-700 mb-2">Prix du CV (FCFA)</label>
                                    <input
                                        id="cv-price"
                                        type="number"
                                        min="0"
                                        value={settings.price}
                                        onChange={(e) => setSettings(prev => ({ ...prev, price: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="contact-email" className="block text-sm font-medium text-gray-700 mb-2">Email de contact</label>
                                    <input
                                        id="contact-email"
                                        type="email"
                                        value={settings.contactEmail}
                                        onChange={(e) => setSettings(prev => ({ ...prev, contactEmail: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Maintenance mode</label>
                                    <div className="flex items-center">
                                        <input
                                            id="maintenance"
                                            type="checkbox"
                                            checked={settings.maintenance}
                                            onChange={(e) => setSettings(prev => ({ ...prev, maintenance: e.target.checked }))}
                                            className="h-4 w-4 text-blue-600 rounded"
                                        />
                                        <label htmlFor="maintenance" className="ml-2 text-gray-700">Activer le mode maintenance</label>
                                    </div>
                                </div>
                                {/* Saving platform settings needs a server: leaving an enabled
                                    button that silently drops the changes is worse than saying so. */}
                                <div>
                                    <button
                                        disabled
                                        title="Nécessite le backend"
                                        className="bg-blue-600 text-white px-6 py-3 rounded-lg opacity-50 cursor-not-allowed"
                                    >
                                        Sauvegarder les paramètres
                                    </button>
                                    <p className="text-sm text-gray-500 mt-2">
                                        L'enregistrement des paramètres sera disponible une fois le backend connecté.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;