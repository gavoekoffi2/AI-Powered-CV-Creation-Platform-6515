import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import { useCV } from '../contexts/CVContext';
import ModernTemplate from '../components/cv_templates/ModernTemplate';
import ClassicTemplate from '../components/cv_templates/ClassicTemplate';
import CreativeTemplate from '../components/cv_templates/CreativeTemplate';
import { downloadCVAsPDF } from '../lib/pdfGenerator';

const { FiCreditCard, FiSmartphone, FiDownload, FiCheck, FiStar, FiAlertCircle } = FiIcons;

const Payment = () => {
  const [paymentMethod, setPaymentMethod] = useState('mobile');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [provider, setProvider] = useState('mtn');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const { cvData, markCVAsPaid } = useCV();
  const navigate = useNavigate();
  const cvRef = useRef(null);

  const paymentMethods = [
    { id: 'mobile', name: 'Mobile Money', icon: FiSmartphone, description: 'MTN, Moov, Orange Money' },
    { id: 'card', name: 'Carte bancaire', icon: FiCreditCard, description: 'Visa, Mastercard' }
  ];

  const mobileProviders = [
    { id: 'mtn', name: 'MTN Mobile Money', color: 'bg-yellow-500' },
    { id: 'moov', name: 'Moov Money', color: 'bg-blue-500' },
    { id: 'orange', name: 'Orange Money', color: 'bg-orange-500' }
  ];

  const validateForm = () => {
    setError('');
    if (paymentMethod === 'mobile') {
      if (!phoneNumber.trim()) {
        setError('Veuillez entrer votre numéro de téléphone.');
        return false;
      }
      const cleanPhone = phoneNumber.replace(/\s+/g, '').replace('+', '');
      if (cleanPhone.length < 8) {
        setError('Le numéro de téléphone doit contenir au moins 8 chiffres.');
        return false;
      }
    } else {
      if (!cardNumber.trim() || cardNumber.replace(/\s/g, '').length < 16) {
        setError('Veuillez entrer un numéro de carte valide (16 chiffres).');
        return false;
      }
      if (!cardExpiry.trim() || !/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setError('Veuillez entrer une date d\'expiration valide (MM/AA).');
        return false;
      }
      if (!cardCvv.trim() || cardCvv.length < 3) {
        setError('Veuillez entrer un CVV valide (3 chiffres).');
        return false;
      }
    }
    return true;
  };

  const handlePayment = async () => {
    if (!cvData) {
      navigate('/create-cv');
      return;
    }
    if (!validateForm()) return;

    setProcessing(true);
    setError('');

    // Simulate payment processing
    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);
      // Mark CV as paid
      if (cvData?.id) markCVAsPaid(cvData.id);
    }, 3000);
  };

  const handleDownloadPDF = async () => {
    if (!cvRef.current) return;
    setDownloading(true);
    try {
      await downloadCVAsPDF(cvRef.current, cvData);
    } catch (err) {
      setError('Erreur lors du téléchargement. Veuillez réessayer.');
    }
    setDownloading(false);
  };

  const renderTemplate = () => {
    if (!cvData) return null;
    switch (cvData.template) {
      case 'modern': return <ModernTemplate data={cvData} />;
      case 'classic': return <ClassicTemplate data={cvData} />;
      case 'creative': return <CreativeTemplate data={cvData} />;
      default: return <ModernTemplate data={cvData} />;
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center py-12 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full bg-white rounded-2xl shadow-xl p-8 text-center"
        >
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <SafeIcon icon={FiCheck} className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Paiement réussi !</h2>
          <p className="text-gray-600 mb-6">Votre CV professionnel est prêt. Cliquez ci-dessous pour le télécharger en PDF.</p>

          {/* Hidden CV for PDF generation */}
          <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
            <div ref={cvRef} style={{ width: '794px', minHeight: '1123px', background: 'white' }}>
              {renderTemplate()}
            </div>
          </div>

          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white py-4 rounded-lg font-semibold hover:from-green-700 hover:to-blue-700 transition-all flex items-center justify-center space-x-2 mb-4"
          >
            {downloading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Génération du PDF...</span>
              </>
            ) : (
              <>
                <SafeIcon icon={FiDownload} className="w-5 h-5" />
                <span>Télécharger mon CV en PDF</span>
              </>
            )}
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Retour au tableau de bord
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* CV Preview */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl shadow-xl p-6"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Aperçu de votre CV</h2>
            {cvData ? (
              <div className="space-y-4">
                <div className="border-b border-gray-200 pb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{cvData.personalInfo?.firstName} {cvData.personalInfo?.lastName}</h3>
                  <p className="text-blue-600">{cvData.personalInfo?.title}</p>
                  <p className="text-gray-600 text-sm mt-2">{cvData.summary}</p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <SafeIcon icon={FiStar} className="w-5 h-5 text-yellow-500" />
                    <span className="text-sm text-gray-700">Design professionnel optimisé</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <SafeIcon icon={FiStar} className="w-5 h-5 text-yellow-500" />
                    <span className="text-sm text-gray-700">Compatible ATS (Applicant Tracking System)</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <SafeIcon icon={FiStar} className="w-5 h-5 text-yellow-500" />
                    <span className="text-sm text-gray-700">Contenu optimisé par IA</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <SafeIcon icon={FiStar} className="w-5 h-5 text-yellow-500" />
                    <span className="text-sm text-gray-700">Format PDF haute qualité</span>
                  </div>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 mt-6">
                  <p className="text-blue-800 font-medium">Prix: <span className="text-2xl">500 FCFA</span></p>
                  <p className="text-blue-600 text-sm">Paiement unique - Téléchargement immédiat</p>
                </div>
              </div>
            ) : (
                <div className="text-center py-8 text-gray-500">
                    <p>Aucun CV à afficher.</p>
                    <button onClick={() => navigate('/create-cv')} className="mt-4 text-blue-600 hover:underline">
                      Créer un CV
                    </button>
                </div>
            )}
          </motion.div>

          {/* Payment Form */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl shadow-xl p-6"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Finaliser le paiement</h2>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center space-x-2">
                <SafeIcon icon={FiAlertCircle} className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            {/* Payment Method Selection */}
            <div className="space-y-4 mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Méthode de paiement</h3>
                {paymentMethods.map(method => (
                    <label key={method.id} className={`flex items-center space-x-4 p-4 border-2 rounded-lg cursor-pointer transition-colors ${paymentMethod === method.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input type="radio" name="paymentMethod" value={method.id} checked={paymentMethod === method.id} onChange={(e) => { setPaymentMethod(e.target.value); setError(''); }} className="sr-only" />
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${paymentMethod === method.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
                            <SafeIcon icon={method.icon} className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="font-medium text-gray-900">{method.name}</p>
                            <p className="text-sm text-gray-600">{method.description}</p>
                        </div>
                    </label>
                ))}
            </div>

            {/* Mobile Money Form */}
            {paymentMethod === 'mobile' && (
                <div className="space-y-4 mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">Mobile Money</h3>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Opérateur</label>
                        <div className="grid grid-cols-1 gap-2">
                             {mobileProviders.map(prov => (
                                <label key={prov.id} className={`flex items-center space-x-3 p-3 border rounded-lg cursor-pointer transition-colors ${provider === prov.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                                    <input type="radio" name="provider" value={prov.id} checked={provider === prov.id} onChange={(e) => setProvider(e.target.value)} className="sr-only" />
                                    <div className={`w-4 h-4 rounded-full ${prov.color}`}></div>
                                    <span className="font-medium text-gray-900">{prov.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Numéro de téléphone <span className="text-red-500">*</span></label>
                        <input
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) => { setPhoneNumber(e.target.value); setError(''); }}
                            placeholder="Ex: +228 90 12 34 56"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            required
                        />
                    </div>
                </div>
            )}

            {/* Card Payment Form */}
            {paymentMethod === 'card' && (
                <div className="space-y-4 mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">Carte bancaire</h3>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Numéro de carte <span className="text-red-500">*</span></label>
                        <input type="text" value={cardNumber} onChange={(e) => { setCardNumber(e.target.value); setError(''); }} placeholder="1234 5678 9012 3456" maxLength={19} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Expiration <span className="text-red-500">*</span></label>
                            <input type="text" value={cardExpiry} onChange={(e) => { setCardExpiry(e.target.value); setError(''); }} placeholder="MM/AA" maxLength={5} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">CVV <span className="text-red-500">*</span></label>
                            <input type="password" value={cardCvv} onChange={(e) => { setCardCvv(e.target.value); setError(''); }} placeholder="123" maxLength={4} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                        </div>
                    </div>
                </div>
            )}

            {/* Payment Button */}
            <button
              onClick={handlePayment}
              disabled={processing || !cvData}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
            >
              {processing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Traitement en cours...</span>
                </>
              ) : (
                <>
                  <span>Payer 500 FCFA</span>
                  <SafeIcon icon={FiDownload} className="w-5 h-5" />
                </>
              )}
            </button>
            <p className="text-xs text-gray-500 text-center mt-4">Paiement sécurisé. Vos données sont protégées.</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
