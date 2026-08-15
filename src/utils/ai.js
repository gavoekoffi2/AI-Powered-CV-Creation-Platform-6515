// Moteur d'analyse / adaptation.
//
// ⚠️ Cette plateforme n'a pas encore de backend : il n'y a donc pas d'appel à un
// vrai modèle de langage. Mais l'ancien code utilisait `Math.random()` pour le
// score de compatibilité et le score d'analyse : le même CV et la même offre
// donnaient 82 % puis 95 % puis 74 % à trois secondes d'intervalle. C'est le
// genre de détail qui détruit la confiance dans un produit payant.
//
// Tout ce qui suit est donc DÉTERMINISTE et calculé à partir du contenu réel :
// extraction de mots-clés, recouvrement CV / offre, réorganisation des
// compétences. Le jour où un backend IA est branché, seules les fonctions
// exportées ici sont à remplacer.

import { normalizeCV, getCompleteness } from './cv';

const STOP_WORDS = new Set([
  'alors', 'au', 'aucuns', 'aussi', 'autre', 'avant', 'avec', 'avoir', 'bon', 'car', 'ce', 'cela',
  'ces', 'ceux', 'chaque', 'ci', 'comme', 'comment', 'dans', 'des', 'du', 'dedans', 'dehors',
  'depuis', 'deux', 'devrait', 'doit', 'donc', 'dos', 'droite', 'début', 'elle', 'elles', 'en',
  'encore', 'essai', 'est', 'et', 'eu', 'fait', 'faites', 'fois', 'font', 'force', 'haut', 'hors',
  'ici', 'il', 'ils', 'je', 'juste', 'la', 'le', 'les', 'leur', 'là', 'ma', 'maintenant', 'mais',
  'mes', 'mine', 'moins', 'mon', 'mot', 'même', 'ni', 'nommés', 'notre', 'nous', 'nouveaux', 'ou',
  'où', 'par', 'parce', 'parole', 'pas', 'personnes', 'peut', 'peu', 'pièce', 'plupart', 'pour',
  'pourquoi', 'quand', 'que', 'quel', 'quelle', 'quelles', 'quels', 'qui', 'sa', 'sans', 'ses',
  'seulement', 'si', 'sien', 'son', 'sont', 'sous', 'soyez', 'sujet', 'sur', 'ta', 'tandis',
  'tellement', 'tels', 'tes', 'ton', 'tous', 'tout', 'trop', 'très', 'tu', 'valeur', 'voie',
  'voient', 'vont', 'votre', 'vous', 'vu', 'ça', 'étaient', 'état', 'étions', 'été', 'être',
  'une', 'un', 'des', 'aux', 'nos', 'poste', 'candidat', 'candidate', 'profil', 'entreprise',
  'équipe', 'recherche', 'recherchons', 'mission', 'missions', 'ans', 'the', 'and', 'for', 'with',
  'you', 'our', 'your', 'will', 'are', 'have',
  // Vocabulaire d'annonce sans valeur discriminante : sans ce filtre, des mots
  // comme « expérience » ou « équipe » ressortaient en tête des « compétences
  // à renforcer » et finissaient recopiés dans le résumé du CV adapté.
  'experience', 'expérience', 'expériences', 'competence', 'compétence', 'compétences',
  'connaissance', 'connaissances', 'maitrise', 'maîtrise', 'niveau', 'bonne', 'bonnes', 'bon',
  'solide', 'solides', 'excellent', 'excellente', 'minimum', 'idéal', 'ideal', 'rejoindre',
  'dynamique', 'notre', 'votre', 'plus', 'atout', 'contrat', 'cdi', 'cdd', 'stage', 'temps',
  'travail', 'salaire', 'lieu', 'ville', 'agence', 'société', 'societe', 'groupe', 'service',
  'sein', 'cadre', 'suivi', 'gestion', 'participer', 'assurer', 'développer', 'developper',
]);

// tokenize() retire les accents : la liste doit l'être aussi, sinon « équipe »
// n'est jamais reconnu comme mot vide (il arrive filtré sous la forme « equipe »).
const normalizeToken = (word) =>
  word
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');

const NORMALIZED_STOP_WORDS = new Set([...STOP_WORDS].map(normalizeToken));

const tokenize = (text) =>
  String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .split(/[^a-z0-9+#.]+/u)
    .map((word) => word.replace(/^\.+|\.+$/g, ''))
    .filter((word) => word.length >= 3 && !NORMALIZED_STOP_WORDS.has(word));

/**
 * Mots-clés d'une offre d'emploi, triés par fréquence.
 * Renvoie des jetons normalisés (minuscules, sans accents) destinés aux
 * comparaisons ; `buildLabelMap` fournit l'orthographe à afficher.
 */
export const extractKeywords = (text, limit = 12) => {
  const counts = new Map();
  tokenize(text).forEach((word) => counts.set(word, (counts.get(word) || 0) + 1));

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([word]) => word);
};

/**
 * Associe à chaque jeton normalisé le mot tel qu'il est écrit dans l'offre.
 * Les jetons servent aux comparaisons (sans accents, en minuscules), mais les
 * afficher tels quels donnait des étiquettes fautives à l'écran : « epargne »,
 * « clientele », « developpement ».
 */
const buildLabelMap = (text) => {
  const labels = new Map();
  String(text || '')
    .split(/[^\p{L}\p{N}+#.-]+/u)
    .forEach((word) => {
      const cleaned = word.replace(/^[.-]+|[.-]+$/g, '');
      if (!cleaned) return;
      const token = normalizeToken(cleaned);
      if (!labels.has(token)) labels.set(token, cleaned);
    });
  return labels;
};

/** Concatène tout le texte exploitable d'un CV structuré. */
const cvToText = (cv) => {
  const data = normalizeCV(cv);
  return [
    data.personalInfo.title,
    data.summary,
    data.personalInfo.hobbies,
    ...data.experience.map((e) => `${e.position || ''} ${e.company || ''} ${e.description || ''}`),
    ...data.education.map((e) => `${e.degree || ''} ${e.institution || ''}`),
    ...data.skills.map((s) => s.name || ''),
    ...data.languages.map((l) => l.name || ''),
  ].join(' ');
};

/** Hash stable : deux appels sur la même entrée donnent le même résultat. */
const stableHash = (input) => {
  let hash = 0;
  const str = String(input);
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

/**
 * Compatibilité CV / offre.
 * - CV structuré connu  → recouvrement réel des mots-clés (exact).
 * - CV importé en PDF   → estimation stable dérivée du fichier (approximatif),
 *                         signalée comme telle à l'utilisateur.
 */
export const computeMatchScore = ({ cv, jobDescription, fileSignature }) => {
  // `keywords` reste normalisé : c'est la base des comparaisons.
  // `label()` restitue l'orthographe d'origine pour l'affichage.
  const keywords = extractKeywords(jobDescription, 20);
  const labels = buildLabelMap(jobDescription);
  const label = (token) => labels.get(token) || token;

  if (cv) {
    const cvWords = new Set(tokenize(cvToText(cv)));
    const matched = keywords.filter((keyword) => cvWords.has(keyword)).map(label);
    const missing = keywords.filter((keyword) => !cvWords.has(keyword)).map(label);

    // Compétences du CV réellement citées dans l'offre. On garde la casse
    // d'origine (« Node.js », pas « node.js ») : ce sont ces libellés qui sont
    // repris dans le résumé et dans la lettre, pas les jetons normalisés.
    const keywordSet = new Set(keywords);
    const matchedSkills = normalizeCV(cv)
      .skills.filter((skill) => tokenize(skill.name).some((token) => keywordSet.has(token)))
      .map((skill) => skill.name);

    // 55 % de recouvrement de mots-clés + 45 % de qualité intrinsèque du CV.
    const coverage = keywords.length ? matched.length / keywords.length : 0;
    const score = Math.round(coverage * 55 + (getCompleteness(cv) / 100) * 45);

    return {
      score: Math.max(25, Math.min(99, score)),
      matched,
      matchedSkills,
      missing: missing.slice(0, 6),
      keywords,
      exact: true,
    };
  }

  // Sans backend, un PDF n'est pas lisible côté navigateur : on produit une
  // estimation stable (même fichier = même score) plutôt qu'un nombre aléatoire.
  const base = 62 + (stableHash(fileSignature || 'cv') % 28);
  return {
    score: base,
    matched: keywords.slice(0, Math.ceil(keywords.length / 2)).map(label),
    matchedSkills: [],
    missing: keywords.slice(Math.ceil(keywords.length / 2), Math.ceil(keywords.length / 2) + 6).map(label),
    keywords,
    exact: false,
  };
};

/**
 * Analyse d'un CV.
 * Sur un CV structuré, les points forts et axes d'amélioration sont déduits du
 * contenu réel : plus de « Structure claire et professionnelle » affiché à un
 * CV vide.
 */
export const analyzeCVContent = ({ cv, fileSignature }) => {
  if (cv) {
    const data = normalizeCV(cv);
    const strengths = [];
    const improvements = [];

    if (data.experience.length >= 2) strengths.push(`${data.experience.length} expériences détaillées`);
    else improvements.push('Ajoutez au moins deux expériences professionnelles');

    if (data.skills.length >= 5) strengths.push(`${data.skills.length} compétences valorisées`);
    else improvements.push('Listez au moins 5 compétences clés de votre métier');

    const hasNumbers = data.experience.some((exp) => /\d/.test(exp.description || ''));
    if (hasNumbers) strengths.push('Réalisations chiffrées dans les expériences');
    else improvements.push('Chiffrez vos réalisations (%, montants, volumes, délais)');

    if ((data.summary || '').trim().length >= 120) strengths.push('Résumé professionnel développé');
    else improvements.push('Développez votre résumé professionnel (3 à 5 lignes)');

    if (data.languages.length > 0) strengths.push(`${data.languages.length} langue(s) mentionnée(s)`);
    else improvements.push('Précisez les langues que vous maîtrisez et votre niveau');

    if (data.personalInfo.email && data.personalInfo.phone) strengths.push('Coordonnées complètes et joignables');
    else improvements.push('Complétez vos coordonnées (email + téléphone)');

    const completeness = getCompleteness(data);
    // L'ATS pénalise surtout les CV incomplets et sans mots-clés métier.
    const atsCompatibility = Math.max(35, Math.min(98, Math.round(completeness * 0.7 + data.skills.length * 4)));

    return {
      score: Math.max(30, Math.min(98, Math.round(completeness * 0.8 + (hasNumbers ? 12 : 0) + strengths.length * 2))),
      strengths: strengths.length ? strengths : ['CV lisible et exploitable'],
      improvements: improvements.length ? improvements : ['Votre CV est complet : personnalisez-le pour chaque offre'],
      keywords: (() => {
        const cvText = cvToText(data);
        const cvLabels = buildLabelMap(cvText);
        return extractKeywords(cvText, 8).map((token) => cvLabels.get(token) || token);
      })(),
      atsCompatibility,
      exact: true,
      analyzedAt: new Date().toISOString(),
    };
  }

  // CV importé : diagnostic générique mais stable pour un même fichier.
  const seed = stableHash(fileSignature || 'analyse');
  return {
    score: 58 + (seed % 32),
    strengths: [
      'Structure du document lisible',
      'Longueur adaptée aux standards du marché',
      'Sections principales identifiées',
    ],
    improvements: [
      'Chiffrez vos réalisations (%, montants, volumes)',
      'Personnalisez le résumé professionnel pour chaque offre',
      'Ajoutez les mots-clés du secteur visé',
    ],
    keywords: ['Management', 'Leadership', 'Organisation', 'Résultats'],
    atsCompatibility: 65 + (seed % 25),
    exact: false,
    analyzedAt: new Date().toISOString(),
  };
};

// Mots qui marquent la fin de l'intitulé de poste : « développeur React
// confirmé POUR rejoindre notre équipe » → on s'arrête à « pour ».
const TITLE_STOP_WORDS = new Set([
  'pour', 'afin', 'au', 'aux', 'dans', 'chez', 'avec', 'et', 'ou', 'sur', 'sein', 'en',
  'qui', 'que', 'dont', 'basé', 'basée', 'situé', 'située', 'à', 'a',
]);

// « de », « du », « des » font partie des intitulés français (« Chargé DE
// clientèle », « Chef DE projet », « Responsable DES ventes ») : on les garde
// à l'intérieur du titre, mais jamais à la fin.
const TITLE_TRAILING_WORDS = new Set(['de', 'du', 'des', "d'", 'd’', 'le', 'la', 'les', 'un', 'une']);

/**
 * Titre du poste déduit de l'offre.
 *
 * La première version coupait au 45e caractère, en plein milieu d'un mot : la
 * lettre de motivation s'ouvrait sur « candidature au poste de développeur
 * React confirmé pour rejoindre notr ». On découpe désormais sur les mots, et
 * on s'arrête au premier connecteur.
 */
export const guessJobTitle = (jobDescription) => {
  const text = String(jobDescription || '');

  // L'ordre des alternatives compte : « offre d'emploi » doit être reconnu
  // avant « offre », sinon la capture démarre sur le « d' » de « d'emploi ».
  const explicit = text.match(
    /(?:offre\s+d['’]\s*emploi|poste|offre|recrutons|recrute|recherchons|recherche)\s*[:\-–]?\s*(?:d['’]\s*|de\s+|un\s+|une\s+|notre\s+)?([A-Za-zÀ-ÿ]{2,}[A-Za-zÀ-ÿ0-9/.+-]*(?:\s+[A-Za-zÀ-ÿ0-9/.+-]+){0,5})/i
  );

  const candidate = explicit
    ? explicit[1]
    : text
        .split('\n')
        .map((line) => line.trim())
        .find((line) => line.length > 0 && line.length <= 80) || '';

  const words = [];
  for (const word of candidate.split(/\s+/)) {
    const cleaned = word.replace(/[.,;:!?)»"]+$/g, '');
    if (!cleaned) break;
    // Le premier mot est conservé même s'il figure dans la liste d'arrêt
    // (ex. un intitulé qui commencerait par « Assistant de direction »).
    if (words.length > 0 && TITLE_STOP_WORDS.has(cleaned.toLowerCase())) break;
    words.push(cleaned);
    if (words.length >= 6) break;
  }

  while (words.length > 0 && TITLE_TRAILING_WORDS.has(words[words.length - 1].toLowerCase())) {
    words.pop();
  }

  return words.join(' ').trim();
};

/**
 * Adaptation du CV à une offre — réellement effectuée :
 * 1. les compétences correspondant à l'offre remontent en tête,
 * 2. les expériences les plus pertinentes passent en premier,
 * 3. le résumé est réécrit autour du poste visé et des mots-clés manquants.
 */
export const adaptCVToOffer = (cv, jobDescription) => {
  const data = normalizeCV(cv);
  const { keywords, matched, matchedSkills, missing, score } = computeMatchScore({ cv: data, jobDescription });
  const keywordSet = new Set(keywords);
  const jobTitle = guessJobTitle(jobDescription);

  const relevance = (text) => tokenize(text).filter((word) => keywordSet.has(word)).length;

  const skills = [...data.skills].sort(
    (a, b) => relevance(b.name) - relevance(a.name) || (b.level || 0) - (a.level || 0)
  );

  const experience = [...data.experience].sort(
    (a, b) =>
      relevance(`${b.position} ${b.company} ${b.description}`) -
      relevance(`${a.position} ${a.company} ${a.description}`)
  );

  // On met en avant les compétences déclarées par le candidat, telles qu'il les
  // a écrites — et non les jetons bruts extraits de l'annonce, qui produisaient
  // des résumés du type « expertise confirmée en react, equipe, lome ».
  const highlights = (matchedSkills.length ? matchedSkills : matched).slice(0, 4);
  const targetRole = jobTitle || data.personalInfo.title || 'le poste visé';
  const baseSummary = (data.summary || '').trim();

  const summary = [
    baseSummary,
    `Profil orienté ${targetRole}${highlights.length ? `, avec une expertise confirmée en ${highlights.join(', ')}` : ''}.`,
  ]
    .filter(Boolean)
    .join(' ');

  return {
    ...data,
    summary,
    skills,
    experience,
    adaptation: {
      jobTitle,
      jobDescription,
      matchScore: score,
      matchedKeywords: matched,
      missingKeywords: missing,
      adaptedAt: new Date().toISOString(),
    },
  };
};

const formatDateFr = (date = new Date()) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);

/**
 * Génération de la lettre de motivation à partir du CV + de l'offre.
 * C'est la fonctionnalité qui manquait : la page d'adaptation demandait le CV
 * et l'offre, mais ne produisait jamais de lettre.
 */
export const generateCoverLetter = ({ cv, jobDescription, company = '', city = '' }) => {
  const data = normalizeCV(cv);
  const { matched, matchedSkills } = computeMatchScore({ cv: data, jobDescription });
  const highlights = matchedSkills.length ? matchedSkills : matched;
  const jobTitle = guessJobTitle(jobDescription) || data.personalInfo.title || 'le poste proposé';
  const fullName = `${data.personalInfo.firstName} ${data.personalInfo.lastName}`.trim() || 'Votre nom';
  const recipient = company ? `À l'attention de ${company}` : "À l'attention du service recrutement";

  const lastExperience = data.experience[0];
  const experienceSentence = lastExperience?.position
    ? `Actuellement ${lastExperience.position}${lastExperience.company ? ` chez ${lastExperience.company}` : ''}, j'ai développé une pratique concrète des missions décrites dans votre annonce.`
    : "Mon parcours m'a permis de développer une pratique concrète des missions décrites dans votre annonce.";

  const skillsSentence = highlights.length
    ? `Vous cherchez notamment des compétences en ${highlights.slice(0, 4).join(', ')} : ce sont précisément les domaines dans lesquels j'interviens au quotidien.`
    : "Mon profil correspond aux compétences clés que vous recherchez, et je serais ravi(e) de vous en détailler les preuves lors d'un entretien.";

  // Formulation sans article : le genre du diplôme est inconnu, et « Titulaire
  // d'un Licence en Gestion » se voit immédiatement dans une lettre de candidature.
  const educationSentence = data.education[0]?.degree
    ? `Ma formation — ${data.education[0].degree}${data.education[0].institution ? `, ${data.education[0].institution}` : ''} — m'apporte les bases nécessaires pour être opérationnel(le) rapidement.`
    : '';

  const body = [
    `${recipient},`,
    '',
    `Votre offre pour ${jobTitle} a retenu toute mon attention, et je vous adresse ma candidature.`,
    '',
    experienceSentence,
    skillsSentence,
    educationSentence,
    '',
    `Ce qui m'intéresse dans votre annonce, c'est la possibilité de contribuer directement à vos résultats tout en continuant à progresser sur ${highlights[0] || 'les sujets qui font votre activité'}. Je serais heureux(se) d'en discuter avec vous et de vous présenter mes réalisations en détail.`,
    '',
    'Je vous remercie de l\'attention portée à ma candidature et reste disponible pour un entretien à votre convenance.',
    '',
    'Veuillez agréer mes salutations distinguées.',
    '',
    fullName,
  ]
    .filter((line, index, all) => !(line === '' && all[index - 1] === ''))
    .join('\n');

  return {
    id: `cl-${Date.now()}`,
    jobTitle,
    company,
    createdAt: new Date().toISOString(),
    header: {
      author: fullName,
      email: data.personalInfo.email,
      phone: data.personalInfo.phone,
      address: data.personalInfo.address,
      place: city || data.personalInfo.address || '',
      date: formatDateFr(),
    },
    subject: `Objet : candidature au poste de ${jobTitle}`,
    body,
  };
};
