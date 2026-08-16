import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';

const { FiFileText, FiSearch, FiEdit, FiTarget, FiStar, FiUsers, FiTrendingUp, FiArrowRight } = FiIcons;

const Home = () => {
    const features = [
        { icon: FiFileText, title: 'Création automatique', description: 'Créez un CV professionnel en quelques minutes avec l\'aide de l\'IA', color: 'text-blue-600' },
        { icon: FiSearch, title: 'Analyse intelligente', description: 'Analysez votre CV existant et obtenez des recommandations personnalisées', color: 'text-green-600' },
        { icon: FiEdit, title: 'Mise à jour facile', description: 'Mettez à jour votre CV rapidement avec l\'assistance IA', color: 'text-purple-600' },
        { icon: FiTarget, title: 'Adaptation ciblée', description: 'Adaptez votre CV automatiquement à chaque offre d\'emploi', color: 'text-orange-600' }
    ];

    const stats = [
        { icon: FiUsers, value: '10,000+', label: 'Utilisateurs satisfaits' },
        { icon: FiFileText, value: '50,000+', label: 'CV créés' },
        { icon: FiStar, value: '4.9/5', label: 'Note moyenne' },
        { icon: FiTrendingUp, value: '85%', label: 'Taux de réussite' }
    ];

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white">
                <div className="absolute inset-0 bg-black/20"></div>
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
                                Créez le CV parfait avec l'<span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Intelligence Artificielle</span>
                            </h1>
                            <p className="text-xl mb-8 text-blue-100">
                                La première plateforme africaine de création de CV intelligents. Analysez, créez et optimisez vos CV pour décrocher l'emploi de vos rêves.
                            </p>
                            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                                <Link to="/create-cv?new=1" className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-8 py-4 rounded-lg font-semibold hover:from-yellow-600 hover:to-orange-600 transition-all transform hover:scale-105 flex items-center justify-center">
                                    Créer mon CV
                                    <SafeIcon icon={FiArrowRight} className="ml-2 w-5 h-5" />
                                </Link>
                                <Link to="/analyze-cv" className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-blue-900 transition-all flex items-center justify-center">
                                    Analyser un CV existant
                                </Link>
                            </div>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="hidden lg:block"
                        >
                            <div className="relative">
                                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                                    <div className="space-y-4">
                                        <div className="h-4 bg-white/20 rounded w-3/4"></div>
                                        <div className="h-4 bg-white/20 rounded w-1/2"></div>
                                        <div className="h-4 bg-white/20 rounded w-2/3"></div>
                                        <div className="space-y-2 mt-6">
                                            <div className="h-3 bg-white/15 rounded"></div>
                                            <div className="h-3 bg-white/15 rounded w-4/5"></div>
                                            <div className="h-3 bg-white/15 rounded w-3/5"></div>
                                        </div>
                                    </div>
                                </div>
                                <div className="absolute -top-4 -right-4 w-16 h-16 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center">
                                    <SafeIcon icon={FiStar} className="w-8 h-8 text-white" />
                                </div>
                            </div>
                        </motion.div>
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
                                className="text-center p-6 rounded-xl bg-gray-50 hover:bg-white hover:shadow-lg transition-all"
                            >
                                <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center ${feature.color}`}>
                                    <SafeIcon icon={feature.icon} className="w-8 h-8" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                                <p className="text-gray-600">{feature.description}</p>
                            </motion.div>
                        ))}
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

            {/* CTA Section */}
            <section className="py-20 bg-gray-900 text-white">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <h2 className="text-3xl lg:text-4xl font-bold mb-6">Prêt à créer votre CV parfait ?</h2>
                        <p className="text-xl text-gray-300 mb-8">
                            Rejoignez des milliers d'Africains qui ont déjà transformé leur carrière avec nos outils intelligents.
                        </p>
                        <Link to="/create-cv?new=1" className="inline-flex items-center bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-8 py-4 rounded-lg font-semibold hover:from-yellow-600 hover:to-orange-600 transition-all transform hover:scale-105">
                            Commencer maintenant
                            <SafeIcon icon={FiArrowRight} className="ml-2 w-5 h-5" />
                        </Link>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};

export default Home;