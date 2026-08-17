import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

/**
 * Placeholder for the legal pages linked from the footer. Those links used to
 * fall through to the catch-all route and silently sent the visitor back to the
 * homepage; showing the real status of the document is more useful — and the
 * actual text has to be written by the operator, not generated.
 */
const LegalNotice = ({ title }) => (
  <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-16">
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-xl p-8"
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{title}</h1>
        <p className="text-gray-600 mb-4">
          Ce document est en cours de rédaction et sera publié ici avant l'ouverture
          du service au public.
        </p>
        <p className="text-gray-600 mb-8">
          Pour toute question d'ici là, écrivez-nous à{' '}
          <a href="mailto:contact@cvintelligence.tg" className="text-blue-600 hover:text-blue-700 underline">
            contact@cvintelligence.tg
          </a>.
        </p>
        <Link to="/" className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
          Retour à l'accueil
        </Link>
      </motion.div>
    </div>
  </div>
);

export default LegalNotice;
