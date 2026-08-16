import React from 'react';
import { Link } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../../common/SafeIcon';

const { FiFacebook, FiTwitter, FiLinkedin, FiMail, FiPhone, FiMapPin } = FiIcons;

const Footer = () => {
    return (
        <footer className="bg-gray-900 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Logo & Description */}
                    <div className="col-span-1 md:col-span-2">
                        <div className="flex items-center space-x-2 mb-4">
                            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-sm">CV</span>
                            </div>
                            <span className="text-xl font-bold">CV Intelligence</span>
                        </div>
                        <p className="text-gray-300 mb-4 max-w-md">
                            La première plateforme africaine de création de CV intelligents. Créez, analysez et optimisez vos CV avec l'intelligence artificielle.
                        </p>
                        <div className="flex space-x-4">
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                <SafeIcon icon={FiFacebook} className="w-5 h-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                <SafeIcon icon={FiTwitter} className="w-5 h-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                <SafeIcon icon={FiLinkedin} className="w-5 h-5" />
                            </a>
                        </div>
                    </div>

                    {/* Services */}
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Services</h3>
                        <ul className="space-y-2">
                            <li><Link to="/create-cv?new=1" className="text-gray-300 hover:text-white transition-colors">Créer un CV</Link></li>
                            <li><Link to="/analyze-cv" className="text-gray-300 hover:text-white transition-colors">Analyser un CV</Link></li>
                            <li><Link to="/update-cv" className="text-gray-300 hover:text-white transition-colors">Mettre à jour</Link></li>
                            <li><Link to="/adapt-cv" className="text-gray-300 hover:text-white transition-colors">Adapter à une offre</Link></li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Contact</h3>
                        <div className="space-y-3">
                            <div className="flex items-center space-x-3">
                                <SafeIcon icon={FiMail} className="w-4 h-4 text-blue-400" />
                                <span className="text-gray-300">contact@cvintelligence.tg</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <SafeIcon icon={FiPhone} className="w-4 h-4 text-blue-400" />
                                <span className="text-gray-300">+228 XX XX XX XX</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <SafeIcon icon={FiMapPin} className="w-4 h-4 text-blue-400" />
                                <span className="text-gray-300">Lomé, Togo</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
                    <p className="text-gray-400 text-sm">© 2024 CV Intelligence. Tous droits réservés.</p>
                    <div className="flex space-x-6 mt-4 md:mt-0">
                        <Link to="/privacy" className="text-gray-400 hover:text-white text-sm transition-colors">Confidentialité</Link>
                        <Link to="/terms" className="text-gray-400 hover:text-white text-sm transition-colors">Conditions d'utilisation</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;