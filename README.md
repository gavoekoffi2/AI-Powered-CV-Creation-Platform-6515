# CV Intelligence

Plateforme de création, d'analyse et d'adaptation de CV, avec génération de lettre de motivation.

## Fonctionnalités

- **Création guidée** — assistant en 6 étapes, 3 modèles, validation des champs et brouillon enregistré automatiquement.
- **Analyse de CV** — score, compatibilité ATS, points forts et axes d'amélioration déduits du contenu réel (gratuit, sans compte).
- **Mise à jour** — nouvelle version d'un CV existant à partir d'une liste de modifications, sans écraser l'original.
- **Adaptation à une offre** — compétences et expériences réordonnées selon les mots-clés de l'annonce, score de compatibilité, **et lettre de motivation générée à partir du CV et de l'offre**.
- **Export PDF** — via l'impression du navigateur (« Enregistrer au format PDF »), après déblocage du document.
- **Espace administrateur** — comptes enregistrés, export CSV, paramètres de la plateforme.

## Démarrer

```bash
npm install
npm run dev      # http://localhost:5173
```

Autres commandes :

```bash
npm run lint     # ESLint
npm run build    # lint + build de production dans dist/
npm run preview  # sert le build de production
```

> Il n'y a pas encore de suite de tests automatisée : `npm run test` n'existe pas.

## Comptes de démonstration

Créés au premier lancement dans le navigateur :

| Rôle | Email | Mot de passe |
| --- | --- | --- |
| Administrateur | `admin@cvai.com` | `adminpassword` |
| Utilisateur | `test@cvai.com` | `testpassword` |

## État du projet : ce qui n'est pas encore branché

Cette version fonctionne **entièrement dans le navigateur**. Trois briques restent à construire côté serveur — les points d'entrée sont isolés pour que le branchement ne touche qu'un fichier :

| Brique | Où | Ce qu'il faut faire |
| --- | --- | --- |
| Authentification | `src/api.js` | Comptes et jetons sont simulés et stockés localement. Passer à une authentification serveur (Supabase est déjà en dépendance) : hachage côté serveur, jetons signés, contrôle des droits administrateur sur chaque requête. |
| Analyse / rédaction | `src/utils/ai.js` | Les calculs sont réels mais lexicaux (extraction de mots-clés, recouvrement). Remplacer par des appels à un modèle de langage, côté serveur. |
| Paiement | `src/pages/Payment.jsx` | Aucun encaissement réel. Brancher un prestataire (Mobile Money, carte) et confirmer le paiement **par webhook serveur**, jamais depuis le navigateur. |

Autres limites assumées :

- **Le contenu d'un PDF importé n'est pas extrait.** L'interface le dit explicitement plutôt que de simuler une extraction. Les offres au format `.txt` sont lues réellement.
- **Les données vivent dans le stockage local du navigateur** : effacer les données de navigation supprime les CV. C'est indiqué dans la page Confidentialité.

## Architecture

```
src/
  api.js                  Backend simulé (contrat { success, data, error })
  config/constants.js     Prix, limites d'import, modèles
  contexts/               Auth, CV (persistance par compte), notifications
  hooks/                  useSessionState (parcours multi-étapes)
  utils/
    cv.js                 Modèle de données, normalisation, validation
    ai.js                 Mots-clés, compatibilité, adaptation, lettre
    files.js              Validation des imports, redimensionnement photo
    print.js              Export PDF via impression
    storage.js            localStorage tolérant aux pannes
  components/
    layout/               Navbar, Footer, routes privées et admin
    ui/                   Composants partagés (import de fichier, étapes, A4…)
    cv_templates/         Modèles de CV et lettre de motivation
  pages/
```

## Technologies

React 18, Vite, React Router 7, Tailwind CSS, Framer Motion, ECharts (chargé à la demande), React Icons.

## Licence

MIT.
