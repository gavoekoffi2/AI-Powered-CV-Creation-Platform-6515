import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiFileText, FiSearch, FiEdit, FiTarget, FiStar, FiUsers, FiTrendingUp, FiArrowRight, FiCheckCircle, FiUpload, FiDownload, FiZap } = FiIcons;

// Fallback gradient for broken images
const ImageWithFallback = ({ src, alt, className, fallbackColor = 'from-blue-600 to-indigo-700' }) => {
    const [failed, setFailed] = React.useState(false);
    if (failed) {
        return (
            <div className={`bg-gradient-to-br ${fallbackColor} flex items-center justify-center ${className}`}>
                <span className="text-white/60 text-4xl font-bold">{alt?.[0] || 'CV'}</span>
            </div>
        );
    }
    return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} loading="lazy" />;
};

const Home = () => {
    const features = [
        { icon: FiFileText, title: 'Création automatique', description: 'Créez un CV professionnel en quelques minutes avec l\'aide de l\'IA', color: 'text-blue-600', bg: 'bg-blue-100' },
        { icon: FiSearch, title: 'Analyse intelligente', description: 'Analysez votre CV existant et obtenez des recommandations personnalisées', color: 'text-green-600', bg: 'bg-green-100' },
        { icon: FiEdit, title: 'Mise à jour facile', description: 'Mettez à jour votre CV rapidement avec l\'assistance IA', color: 'text-purple-600', bg: 'bg-purple-100' },
        { icon: FiTarget, title: 'Adaptation ciblée', description: 'Adaptez votre CV automatiquement à chaque offre d\'emploi', color: 'text-orange-600', bg: 'bg-orange-100' }
    ];

    const stats = [
        { icon: FiUsers, value: '10,000+', label: 'Utilisateurs satisfaits' },
        { icon: FiFileText, value: '50,000+', label: 'CV créés' },
        { icon: FiStar, value: '4.9/5', label: 'Note moyenne' },
        { icon: FiTrendingUp, value: '85%', label: 'Taux de réussite' }
    ];

    const steps = [
        { num: '01', icon: FiUpload, title: 'Choisissez un modèle', description: 'Sélectionnez parmi nos modèles professionnels conçus pour le marché africain' },
        { num: '02', icon: FiEdit, title: 'Remplissez vos infos', description: 'Notre assistant IA vous guide pour rédiger chaque section de manière optimale' },
        { num: '03', icon: FiZap, title: 'L\'IA optimise', description: 'Notre intelligence artificielle analyse et améliore automatiquement votre CV' },
        { num: '04', icon: FiDownload, title: 'Téléchargez', description: 'Obtenez votre CV professionnel en PDF, prêt à être envoyé aux recruteurs' }
    ];

    const testimonials = [
        { name: 'Aïcha Diallo', role: 'Ingénieure logiciel', location: 'Dakar, Sénégal', text: 'Grâce à CV Intelligence, j\'ai décroché mon poste en seulement 2 semaines. L\'IA a vraiment optimisé mon CV pour le rendre plus attractif.', initials: 'AD', gradient: 'from-amber-500 to-orange-600' },
        { name: 'Kofi Mensah', role: 'Chef de projet', location: 'Accra, Ghana', text: 'La fonctionnalité d\'adaptation aux offres d\'emploi est incroyable. Mon CV est maintenant parfaitement ciblé pour chaque candidature.', initials: 'KM', gradient: 'from-blue-500 to-indigo-600' },
        { name: 'Fatou Traoré', role: 'Comptable senior', location: 'Abidjan, Côte d\'Ivoire', text: 'Interface simple et résultats professionnels. J\'ai recommandé CV Intelligence à tous mes collègues. Le rapport qualité-prix est excellent.', initials: 'FT', gradient: 'from-green-500 to-teal-600' },
        { name: 'Ibrahim Ouédraogo', role: 'Développeur web', location: 'Ouagadougou, Burkina Faso', text: 'L\'analyse IA de mon CV m\'a révélé des points d\'amélioration que je n\'aurais jamais vus seul. Score passé de 62 à 91 !', initials: 'IO', gradient: 'from-purple-500 to-pink-600' },
        { name: 'Aminata Koffi', role: 'Responsable RH', location: 'Lomé, Togo', text: 'En tant que RH, je sais reconnaître un bon CV. Ceux générés par CV Intelligence passent tous nos filtres ATS sans problème.', initials: 'AK', gradient: 'from-red-500 to-rose-600' },
        { name: 'Jean-Pierre Adou', role: 'Directeur commercial', location: 'Douala, Cameroun', text: 'La plateforme est vraiment pensée pour le marché africain. Les modèles sont modernes et les prix sont accessibles. Excellent travail !', initials: 'JA', gradient: 'from-cyan-500 to-blue-600' }
    ];

    const pricing = [
        { name: 'Analyse gratuite', price: 'Gratuit', description: 'Analysez votre CV existant', features: ['Analyse IA complète', 'Score de compatibilité ATS', 'Recommandations personnalisées', 'Mots-clés suggérés'], cta: 'Analyser mon CV', link: '/analyze-cv', popular: false },
        { name: 'CV Professionnel', price: '500 FCFA', description: 'Créez et téléchargez votre CV', features: ['3 modèles professionnels', 'Optimisation IA du contenu', 'Export PDF haute qualité', 'Adaptation aux offres', 'Mises à jour illimitées'], cta: 'Créer mon CV', link: '/create-cv', popular: true },
    ];

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white">
                <div className="absolute inset-0 bg-black/20"></div>
                {/* Decorative circles */}
                <div className="absolute top-20 right-10 w-72 h-72 bg-yellow-500/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-10 left-10 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl"></div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <div className="inline-flex items-center bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
                                <SafeIcon icon={FiZap} className="w-4 h-4 text-yellow-400 mr-2" />
                                <span className="text-sm text-blue-100">Propulsé par l'Intelligence Artificielle</span>
                            </div>
                            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
                                Créez le CV parfait avec l'<span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Intelligence Artificielle</span>
                            </h1>
                            <p className="text-xl mb-8 text-blue-100">
                                La première plateforme africaine de création de CV intelligents. Analysez, créez et optimisez vos CV pour décrocher l'emploi de vos rêves.
                            </p>
                            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                                <Link to="/create-cv" className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-8 py-4 rounded-lg font-semibold hover:from-yellow-600 hover:to-orange-600 transition-all transform hover:scale-105 flex items-center justify-center shadow-lg shadow-orange-500/30">
                                    Créer mon CV
                                    <SafeIcon icon={FiArrowRight} className="ml-2 w-5 h-5" />
                                </Link>
                                <Link to="/analyze-cv" className="border-2 border-white/50 text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-blue-900 transition-all flex items-center justify-center backdrop-blur-sm">
                                    Analyser un CV existant
                                </Link>
                            </div>
                            {/* Trust indicators */}
                            <div className="mt-8 flex items-center space-x-6 text-blue-200 text-sm">
                                <div className="flex items-center space-x-1">
                                    <SafeIcon icon={FiCheckCircle} className="w-4 h-4 text-green-400" />
                                    <span>Gratuit pour l'analyse</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                    <SafeIcon icon={FiCheckCircle} className="w-4 h-4 text-green-400" />
                                    <span>500 FCFA seulement</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Hero image - African professionals */}
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="hidden lg:block"
                        >
                            <div className="relative">
                                {/* Main professional image */}
                                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-3 border border-white/20 shadow-2xl">
                                    <ImageWithFallback
                                        src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=600&h=450&fit=crop&crop=faces"
                                        alt="Professionnelle africaine"
                                        className="w-full h-[340px] object-cover rounded-xl"
                                        fallbackColor="from-blue-700 to-indigo-800"
                                    />
                                    <div className="mt-3 p-3 bg-white/10 rounded-lg">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                                                <SafeIcon icon={FiCheckCircle} className="w-5 h-5 text-white" />
                                            </div>
                                            <div>
                                                <p className="text-white font-medium text-sm">CV optimisé par l'IA</p>
                                                <p className="text-blue-200 text-xs">Score ATS: 95/100</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {/* Floating card */}
                                <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl p-4 flex items-center space-x-3">
                                    <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center">
                                        <SafeIcon icon={FiStar} className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-gray-900 font-bold text-lg">4.9/5</p>
                                        <p className="text-gray-500 text-xs">+10 000 avis</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Trusted by section */}
            <section className="py-8 bg-gray-50 border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-12 text-gray-400">
                        <span className="text-sm font-medium uppercase tracking-wider">Utilisé dans</span>
                        <div className="flex flex-wrap items-center justify-center gap-8 text-sm font-semibold">
                            <span>Togo</span>
                            <span>Sénégal</span>
                            <span>Côte d'Ivoire</span>
                            <span>Ghana</span>
                            <span>Cameroun</span>
                            <span>Burkina Faso</span>
                            <span>Bénin</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Pourquoi choisir CV Intelligence ?</h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Notre plateforme combine l'intelligence artificielle et l'expertise RH pour vous offrir les meilleurs outils de création de CV.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: index * 0.1 }}
                                viewport={{ once: true }}
                                className="text-center p-6 rounded-xl bg-gray-50 hover:bg-white hover:shadow-xl transition-all group"
                            >
                                <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl ${feature.bg} flex items-center justify-center ${feature.color} group-hover:scale-110 transition-transform`}>
                                    <SafeIcon icon={feature.icon} className="w-8 h-8" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                                <p className="text-gray-600">{feature.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How it works */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Comment ça marche ?</h2>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                            En 4 étapes simples, obtenez un CV professionnel optimisé pour le marché de l'emploi africain.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {steps.map((step, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.15 }}
                                viewport={{ once: true }}
                                className="relative"
                            >
                                <div className="text-center">
                                    <div className="text-5xl font-black text-blue-100 mb-4">{step.num}</div>
                                    <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                                        <SafeIcon icon={step.icon} className="w-7 h-7" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{step.title}</h3>
                                    <p className="text-gray-600 text-sm">{step.description}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* African professionals showcase */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.7 }}
                            viewport={{ once: true }}
                        >
                            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
                                Conçu pour les <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">professionnels africains</span>
                            </h2>
                            <p className="text-lg text-gray-600 mb-8">
                                Nos modèles de CV sont spécialement conçus pour répondre aux attentes des recruteurs en Afrique et à l'international. Chaque détail est pensé pour maximiser vos chances.
                            </p>
                            <div className="space-y-4">
                                {[
                                    'Modèles adaptés au marché africain et international',
                                    'Compatible avec les systèmes ATS des grandes entreprises',
                                    'Paiement facile via Mobile Money (MTN, Moov, Orange)',
                                    'Support en français pour toute l\'Afrique francophone'
                                ].map((item, i) => (
                                    <div key={i} className="flex items-start space-x-3">
                                        <SafeIcon icon={FiCheckCircle} className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                                        <span className="text-gray-700">{item}</span>
                                    </div>
                                ))}
                            </div>
                            <Link to="/create-cv" className="inline-flex items-center mt-8 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-all">
                                Commencer maintenant
                                <SafeIcon icon={FiArrowRight} className="ml-2 w-5 h-5" />
                            </Link>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.7 }}
                            viewport={{ once: true }}
                            className="grid grid-cols-2 gap-4"
                        >
                            <div className="space-y-4">
                                <ImageWithFallback
                                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop&crop=faces"
                                    alt="Professionnel africain"
                                    className="w-full h-64 object-cover rounded-2xl shadow-lg"
                                    fallbackColor="from-blue-500 to-indigo-600"
                                />
                                <ImageWithFallback
                                    src="https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=400&h=300&fit=crop&crop=faces"
                                    alt="Femme professionnelle africaine"
                                    className="w-full h-48 object-cover rounded-2xl shadow-lg"
                                    fallbackColor="from-amber-500 to-orange-600"
                                />
                            </div>
                            <div className="space-y-4 pt-8">
                                <ImageWithFallback
                                    src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=300&fit=crop&crop=faces"
                                    alt="Homme d'affaires africain"
                                    className="w-full h-48 object-cover rounded-2xl shadow-lg"
                                    fallbackColor="from-green-500 to-teal-600"
                                />
                                <ImageWithFallback
                                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=500&fit=crop&crop=faces"
                                    alt="Femme d'affaires"
                                    className="w-full h-64 object-cover rounded-2xl shadow-lg"
                                    fallbackColor="from-purple-500 to-pink-600"
                                />
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        {stats.map((stat, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, scale: 0.5 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.6, delay: index * 0.1 }}
                                viewport={{ once: true }}
                                className="text-center"
                            >
                                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-white/20 flex items-center justify-center">
                                    <SafeIcon icon={stat.icon} className="w-6 h-6" />
                                </div>
                                <div className="text-2xl lg:text-3xl font-bold mb-1">{stat.value}</div>
                                <div className="text-blue-100">{stat.label}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials Section */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Ce que disent nos utilisateurs</h2>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                            Des milliers de professionnels africains font confiance à CV Intelligence pour leur carrière.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {testimonials.map((t, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                viewport={{ once: true }}
                                className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow"
                            >
                                <div className="flex items-center space-x-3 mb-4">
                                    <div className={`w-12 h-12 bg-gradient-to-r ${t.gradient} rounded-full flex items-center justify-center text-white font-bold text-sm`}>
                                        {t.initials}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">{t.name}</p>
                                        <p className="text-sm text-gray-500">{t.role} - {t.location}</p>
                                    </div>
                                </div>
                                <div className="flex mb-3">
                                    {[...Array(5)].map((_, i) => (
                                        <SafeIcon key={i} icon={FiStar} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                    ))}
                                </div>
                                <p className="text-gray-600 text-sm leading-relaxed">"{t.text}"</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section className="py-20 bg-white">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Tarifs simples et accessibles</h2>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                            Pas d'abonnement, pas de frais cachés. Payez uniquement quand vous êtes satisfait.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
                        {pricing.map((plan, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                viewport={{ once: true }}
                                className={`relative rounded-2xl p-8 ${plan.popular ? 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-2xl shadow-blue-500/30 scale-105' : 'bg-gray-50 text-gray-900 border border-gray-200'}`}
                            >
                                {plan.popular && (
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-sm font-semibold px-4 py-1 rounded-full">
                                        Populaire
                                    </div>
                                )}
                                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                                <div className="mb-4">
                                    <span className="text-4xl font-bold">{plan.price}</span>
                                    {plan.price !== 'Gratuit' && <span className={`text-sm ml-1 ${plan.popular ? 'text-blue-200' : 'text-gray-500'}`}>/ CV</span>}
                                </div>
                                <p className={`text-sm mb-6 ${plan.popular ? 'text-blue-200' : 'text-gray-500'}`}>{plan.description}</p>
                                <ul className="space-y-3 mb-8">
                                    {plan.features.map((f, i) => (
                                        <li key={i} className="flex items-center space-x-2">
                                            <SafeIcon icon={FiCheckCircle} className={`w-4 h-4 ${plan.popular ? 'text-green-300' : 'text-green-500'}`} />
                                            <span className="text-sm">{f}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Link to={plan.link} className={`block text-center py-3 rounded-lg font-semibold transition-all ${plan.popular ? 'bg-white text-blue-600 hover:bg-gray-100' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>
                                    {plan.cta}
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gray-900 text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-900/50 to-indigo-900/50"></div>
                <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl lg:text-4xl font-bold mb-6">Prêt à transformer votre carrière ?</h2>
                        <p className="text-xl text-gray-300 mb-8">
                            Rejoignez des milliers de professionnels africains qui ont déjà boosté leur carrière avec nos outils intelligents.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                            <Link to="/create-cv" className="inline-flex items-center bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-8 py-4 rounded-lg font-semibold hover:from-yellow-600 hover:to-orange-600 transition-all transform hover:scale-105 shadow-lg shadow-orange-500/30">
                                Créer mon CV maintenant
                                <SafeIcon icon={FiArrowRight} className="ml-2 w-5 h-5" />
                            </Link>
                            <Link to="/auth" className="inline-flex items-center border-2 border-white/30 text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/10 transition-all">
                                Créer un compte gratuit
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};

export default Home;
