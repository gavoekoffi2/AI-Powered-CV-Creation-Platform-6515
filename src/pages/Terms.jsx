import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Terms = () => {
    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-lg p-8 lg:p-12">
                    <h1 className="text-3xl font-bold text-gray-900 mb-8">Conditions Générales d'Utilisation</h1>
                    <p className="text-gray-500 text-sm mb-8">Dernière mise à jour : Mars 2025</p>

                    <div className="prose prose-gray max-w-none space-y-6">
                        <section>
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Objet</h2>
                            <p className="text-gray-600">Les présentes conditions générales régissent l'utilisation de la plateforme CV Intelligence, un service de création et d'optimisation de CV propulsé par l'intelligence artificielle.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Inscription</h2>
                            <p className="text-gray-600">L'inscription est gratuite. L'utilisateur s'engage à fournir des informations exactes et à maintenir la confidentialité de ses identifiants de connexion.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Services</h2>
                            <ul className="list-disc pl-6 text-gray-600 space-y-1 mt-2">
                                <li><strong>Analyse de CV :</strong> Service gratuit d'évaluation de votre CV existant</li>
                                <li><strong>Création de CV :</strong> Génération de CV professionnels à 500 FCFA par CV</li>
                                <li><strong>Mise à jour :</strong> Modification de CV existants avec assistance IA</li>
                                <li><strong>Adaptation :</strong> Optimisation de votre CV pour une offre d'emploi spécifique</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Paiement</h2>
                            <p className="text-gray-600">Les paiements sont effectués via Mobile Money (MTN, Moov, Orange) ou carte bancaire. Le prix affiché est le prix final, sans frais cachés. Le téléchargement est disponible immédiatement après le paiement.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Propriété intellectuelle</h2>
                            <p className="text-gray-600">Les CV générés par la plateforme appartiennent entièrement à l'utilisateur. CV Intelligence conserve un droit d'utilisation limité pour l'amélioration de ses services.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Responsabilité</h2>
                            <p className="text-gray-600">CV Intelligence s'efforce de fournir des services de qualité mais ne garantit pas l'obtention d'un emploi. L'utilisateur est responsable de la véracité des informations contenues dans son CV.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Contact</h2>
                            <p className="text-gray-600">Pour toute question, contactez-nous à contact@cvintelligence.tg.</p>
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

export default Terms;
