import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const PrivacyPolicy = () => {
    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-lg p-8 lg:p-12">
                    <h1 className="text-3xl font-bold text-gray-900 mb-8">Politique de Confidentialité</h1>
                    <p className="text-gray-500 text-sm mb-8">Dernière mise à jour : Mars 2025</p>

                    <div className="prose prose-gray max-w-none space-y-6">
                        <section>
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Collecte des données</h2>
                            <p className="text-gray-600">Nous collectons les informations que vous nous fournissez directement lors de la création de votre compte et de vos CV : nom, email, téléphone, et les informations contenues dans vos CV (expériences, compétences, formation).</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Utilisation des données</h2>
                            <p className="text-gray-600">Vos données sont utilisées uniquement pour :</p>
                            <ul className="list-disc pl-6 text-gray-600 space-y-1 mt-2">
                                <li>La création et la gestion de votre compte</li>
                                <li>La génération, l'analyse et l'optimisation de vos CV</li>
                                <li>Le traitement de vos paiements</li>
                                <li>L'amélioration de nos services</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Protection des données</h2>
                            <p className="text-gray-600">Nous mettons en place des mesures de sécurité techniques et organisationnelles pour protéger vos données personnelles contre tout accès non autorisé, modification, divulgation ou destruction.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Partage des données</h2>
                            <p className="text-gray-600">Nous ne vendons, ne louons ni ne partageons vos données personnelles avec des tiers, sauf dans les cas prévus par la loi ou avec votre consentement explicite.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Vos droits</h2>
                            <p className="text-gray-600">Vous disposez d'un droit d'accès, de rectification, de suppression et de portabilité de vos données personnelles. Pour exercer ces droits, contactez-nous à contact@cvintelligence.tg.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Contact</h2>
                            <p className="text-gray-600">Pour toute question concernant cette politique de confidentialité, contactez-nous :</p>
                            <p className="text-gray-600 mt-2">Email : contact@cvintelligence.tg<br />Adresse : Lomé, Togo</p>
                        </section>
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-200">
                        <Link to="/" className="text-blue-600 hover:text-blue-700 font-medium">← Retour à l'accueil</Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default PrivacyPolicy;
