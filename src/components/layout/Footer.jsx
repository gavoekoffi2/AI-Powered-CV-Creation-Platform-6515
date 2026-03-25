import React from 'react';
import { Link } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../../common/SafeIcon';

const { FiFacebook, FiTwitter, FiLinkedin, FiMail, FiPhone, FiMapPin } = FiIcons;

const Footer = () => {
    const currentYear = new Date().getFullYear();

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
                            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-gray-400 hover:bg-blue-600 hover:text-white transition-all">
                                <SafeIcon icon={FiFacebook} className="w-5 h-5" />
                            </a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-gray-400 hover:bg-blue-400 hover:text-white transition-all">
                                <SafeIcon icon={FiTwitter} className="w-5 h-5" />
                            </a>
                            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-gray-400 hover:bg-blue-700 hover:text-white transition-all">
                                <SafeIcon icon={FiLinkedin} className="w-5 h-5" />
                            </a>
                        </div>
                    </div>

                    {/* Services */}
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Services</h3>
                        <ul className="space-y-2">
                            <li><Link to="/create-cv" className="text-gray-300 hover:text-white transition-colors">Créer un CV</Link></li>
                            <li><Link to="/analyze-cv" className="text-gray-300 hover:text-white transition-colors">Analyser un CV</Link></li>
                            <li><Link to="/update-cv" className="text-gray-300 hover:text-white transition-colors">Mettre à jour</Link></li>
                            <li><Link to="/adapt-cv" className="text-gray-300 hover:text-white transition-colors">Adapter à une offre</Link></li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Contact</h3>
                        <div className="space-y-3">
                            <a href="mailto:contact@cvintelligence.tg" className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors">
                                <SafeIcon icon={FiMail} className="w-4 h-4 text-blue-400" />
                                <span>contact@cvintelligence.tg</span>
                            </a>
                            <a href="tel:+22890000000" className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors">
                                <SafeIcon icon={FiPhone} className="w-4 h-4 text-blue-400" />
                                <span>+228 90 00 00 00</span>
                            </a>
                            <div className="flex items-center space-x-3">
                                <SafeIcon icon={FiMapPin} className="w-4 h-4 text-blue-400" />
                                <span className="text-gray-300">Lomé, Togo</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
                    <p className="text-gray-400 text-sm">&copy; {currentYear} CV Intelligence. Tous droits réservés.</p>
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
