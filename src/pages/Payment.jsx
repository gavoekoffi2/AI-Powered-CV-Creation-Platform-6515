import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import { useCV } from '../contexts/CVContext';

const { FiCreditCard, FiSmartphone, FiDownload, FiCheck, FiStar } = FiIcons;

const Payment = () => {
  const [paymentMethod, setPaymentMethod] = useState('mobile');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [provider, setProvider] = useState('mtn');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const { cvData, markCVAsPaid } = useCV();
  const navigate = useNavigate();
  const timers = useRef([]);

  // Abandoning the page mid-payment must not keep timers alive: they would
  // unlock the CV and navigate long after the user left.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  // Nothing to pay for twice. The `success` guard keeps the confirmation
  // screen of the payment that just succeeded from being cut short.
  useEffect(() => {
    if (cvData?.isPaid && !success) {
      navigate('/preview-cv', { replace: true });
    }
  }, [cvData, success, navigate]);

  const paymentMethods = [
    { id: 'mobile', name: 'Mobile Money', icon: FiSmartphone, description: 'MTN, Moov, Orange Money' },
    { id: 'card', name: 'Carte bancaire', icon: FiCreditCard, description: 'Visa, Mastercard' }
  ];

  const mobileProviders = [
    { id: 'mtn', name: 'MTN Mobile Money', color: 'bg-yellow-500' },
    { id: 'moov', name: 'Moov Money', color: 'bg-blue-500' },
    { id: 'orange', name: 'Orange Money', color: 'bg-orange-500' }
  ];

  const validatePayment = () => {
    if (paymentMethod === 'mobile') {
      const digits = phoneNumber.replace(/[^0-9]/g, '');
      if (digits.length < 8) {
        return 'Veuillez saisir un numéro de téléphone valide.';
      }
    } else if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\s/g, '');
      if (!/^[0-9]{13,19}$/.test(digits)) {
        return 'Numéro de carte invalide.';
      }
      if (!/^(0[1-9]|1[0-2])\/[0-9]{2}$/.test(cardExpiry)) {
        return "Date d'expiration invalide (format MM/AA).";
      }
      if (!/^[0-9]{3,4}$/.test(cardCvv)) {
        return 'CVV invalide.';
      }
    }
    return '';
  };

  const handlePayment = async () => {
    if (!cvData) {
      navigate('/create-cv');
      return;
    }

    const validationError = validatePayment();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setProcessing(true);
    // Simulate payment processing
    timers.current.push(setTimeout(() => {
      setProcessing(false);
      setSuccess(true);

      // Unlock the CV, then open the preview which triggers the print/PDF
      // dialog on arrival.
      markCVAsPaid(cvData.id);
      timers.current.push(setTimeout(() => {
        navigate('/preview-cv?print=1');
      }, 2000));

    }, 3000));
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center py-12 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center"
        >
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <SafeIcon icon={FiCheck} className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Paiement réussi !</h2>
          <p className="text-gray-600 mb-6">Votre CV a été débloqué. La fenêtre de téléchargement PDF va s'ouvrir automatiquement.</p>
          <div className="flex items-center justify-center space-x-2 text-blue-600">
            <SafeIcon icon={FiDownload} className="w-5 h-5 animate-bounce" />
            <span>Préparation du PDF...</span>
          </div>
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
                    <p>Aucun CV à afficher. Retournez à la création de CV.</p>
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

            {/* Payment Method Selection */}
            <div className="space-y-4 mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Méthode de paiement</h3>
                {paymentMethods.map(method => (
                    <label key={method.id} className={`flex items-center space-x-4 p-4 border-2 rounded-lg cursor-pointer transition-colors ${paymentMethod === method.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input
                            type="radio"
                            name="paymentMethod"
                            value={method.id}
                            checked={paymentMethod === method.id}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="sr-only"
                        />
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
                    {/* Provider Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Opérateur</label>
                        <div className="grid grid-cols-1 gap-2">
                             {mobileProviders.map(prov => (
                                <label key={prov.id} className={`flex items-center space-x-3 p-3 border rounded-lg cursor-pointer transition-colors ${provider === prov.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                                    <input
                                        type="radio"
                                        name="provider"
                                        value={prov.id}
                                        checked={provider === prov.id}
                                        onChange={(e) => setProvider(e.target.value)}
                                        className="sr-only"
                                    />
                                    <div className={`w-4 h-4 rounded-full ${prov.color}`}></div>
                                    <span className="font-medium text-gray-900">{prov.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                    {/* Phone Number */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Numéro de téléphone</label>
                        <input
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="Ex: +228 XX XX XX XX"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                </div>
            )}

            {/* Card Payment Form */}
            {paymentMethod === 'card' && (
                <div className="space-y-4 mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">Carte bancaire</h3>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Numéro de carte</label>
                        <input
                            type="text"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            placeholder="1234 5678 9012 3456"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Date d'expiration</label>
                            <input
                                type="text"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(e.target.value)}
                                placeholder="MM/AA"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                            <input
                                type="text"
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value)}
                                placeholder="123"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                    </div>
                </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4">
                {error}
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