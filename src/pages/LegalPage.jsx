import React from 'react';
import { SUPPORT_EMAIL, CV_PRICE_LABEL } from '../config/constants';

/**
 * Mentions légales / confidentialité.
 * Le pied de page pointait vers /privacy et /terms — deux routes inexistantes
 * qui renvoyaient l'utilisateur sur l'accueil sans explication.
 */
const CONTENT = {
  privacy: {
    title: 'Politique de confidentialité',
    sections: [
      {
        heading: 'Données collectées',
        body: `Pour créer votre compte, nous collectons votre nom, votre adresse email et, si vous le souhaitez, votre numéro de téléphone. Les informations que vous saisissez dans vos CV (parcours, formation, compétences, photo) sont nécessaires à la génération de vos documents.`,
      },
      {
        heading: 'Où sont stockées vos données',
        body: `Dans la version actuelle de la plateforme, vos CV et votre compte sont enregistrés dans le stockage local de votre navigateur. Ils ne quittent pas votre appareil et ne sont transmis à aucun serveur. Effacer les données de navigation supprime donc définitivement vos CV.`,
      },
      {
        heading: 'Conservation et suppression',
        body: `Vous pouvez supprimer chacun de vos CV depuis votre tableau de bord, à tout moment et sans justification.`,
      },
      {
        heading: 'Contact',
        body: `Pour toute question relative à vos données : ${SUPPORT_EMAIL}.`,
      },
    ],
  },
  terms: {
    title: "Conditions d'utilisation",
    sections: [
      {
        heading: 'Objet du service',
        body: `CV Intelligence permet de créer, analyser, mettre à jour et adapter des CV, ainsi que de générer une lettre de motivation à partir d'une offre d'emploi.`,
      },
      {
        heading: 'Tarification',
        body: `La création, l'aperçu et l'analyse sont gratuits. Le téléchargement d'un CV au format PDF est facturé ${CV_PRICE_LABEL}, en paiement unique et sans abonnement. Une fois débloqué, un CV peut être téléchargé autant de fois que nécessaire.`,
      },
      {
        heading: 'Responsabilité',
        body: `Les analyses et recommandations sont des aides à la décision. Vous restez responsable de l'exactitude des informations figurant dans vos documents et de leur usage lors de vos candidatures.`,
      },
      {
        heading: 'Assistance',
        body: `Une question, une réclamation : ${SUPPORT_EMAIL}.`,
      },
    ],
  },
};

const LegalPage = ({ type = 'privacy' }) => {
  const content = CONTENT[type] ?? CONTENT.privacy;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <article className="rounded-2xl bg-white p-8 shadow-lg">
          <h1 className="mb-8 text-3xl font-bold text-gray-900">{content.title}</h1>
          <div className="space-y-8">
            {content.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="mb-2 text-lg font-semibold text-gray-900">{section.heading}</h2>
                <p className="leading-relaxed text-gray-700">{section.body}</p>
              </section>
            ))}
          </div>
          <p className="mt-10 border-t border-gray-200 pt-6 text-sm text-gray-500">
            Dernière mise à jour : {new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(new Date())}
          </p>
        </article>
      </div>
    </div>
  );
};

export default LegalPage;
