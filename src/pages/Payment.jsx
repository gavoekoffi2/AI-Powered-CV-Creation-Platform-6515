import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import Field from '../components/ui/Field';
import { useCV } from '../contexts/CVContext';
import { useToast } from '../contexts/ToastContext';
import { CV_PRICE_LABEL } from '../config/constants';
import { getCVLabel, isValidPhone } from '../utils/cv';

const { FiCreditCard, FiSmartphone, FiDownload, FiCheck, FiStar, FiFileText, FiPrinter } = FiIcons;

const PAYMENT_METHODS = [
  { id: 'mobile', name: 'Mobile Money', icon: FiSmartphone, description: 'MTN, Moov, Orange Money' },
  { id: 'card', name: 'Carte bancaire', icon: FiCreditCard, description: 'Visa, Mastercard' },
];

const MOBILE_PROVIDERS = [
  { id: 'mtn', name: 'MTN Mobile Money', color: 'bg-yellow-500' },
  { id: 'moov', name: 'Moov Money', color: 'bg-blue-500' },
  { id: 'orange', name: 'Orange Money', color: 'bg-orange-500' },
];

const onlyDigits = (value) => value.replace(/\D/g, '');

/** Contrôle de cohérence du numéro de carte (algorithme de Luhn). */
const isValidCardNumber = (value) => {
  const digits = onlyDigits(value);
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
};

const isValidExpiry = (value) => {
  const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
};

/**
 * Tunnel de paiement.
 *
 * Corrections majeures :
 *  1. LE PAIEMENT NE DÉBLOQUAIT RIEN. Après le « Paiement réussi ! », le CV
 *     restait `isPaid: false` : le compteur « Téléchargements » du tableau de
 *     bord affichait toujours 0, le bouton de téléchargement n'apparaissait
 *     jamais, et la page proposait de repayer le même document.
 *  2. LE TÉLÉCHARGEMENT ÉTAIT FACTICE (`link.href = '#'`) : le client payait et
 *     ne recevait aucun fichier — puis était redirigé de force au bout de deux
 *     secondes, sans possibilité de réessayer.
 *  3. AUCUNE VALIDATION : on pouvait « payer » sans numéro de téléphone, ou avec
 *     un numéro de carte vide (les champs carte n'étaient même pas contrôlés).
 *  4. IMPASSE : sans CV en mémoire, le bouton était simplement désactivé, sans
 *     expliquer quoi faire.
 *
 * ⚠️ Aucun encaissement réel n'a lieu : il n'y a pas de PSP branché. Toute
 * intégration réelle (PayGate, CinetPay, Flooz/T-Money, Stripe…) doit être
 * confirmée côté serveur via webhook — jamais depuis le navigateur.
 */
const Payment = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { cvs, getCV, currentCV, markAsPaid } = useCV();

  const requestedId = searchParams.get('cv');
  const cv = useMemo(
    () => (requestedId ? getCV(requestedId) : currentCV) ?? cvs.find((item) => !item.isPaid) ?? null,
    [requestedId, getCV, currentCV, cvs]
  );

  const [paymentMethod, setPaymentMethod] = useState('mobile');
  const [provider, setProvider] = useState('mtn');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '' });
  const [errors, setErrors] = useState({});
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const nextErrors = {};

    if (paymentMethod === 'mobile') {
      if (!phoneNumber.trim()) nextErrors.phone = 'Le numéro de téléphone est requis.';
      else if (!isValidPhone(phoneNumber)) nextErrors.phone = 'Numéro invalide (8 à 15 chiffres).';
    } else {
      if (!isValidCardNumber(card.number)) nextErrors.cardNumber = 'Numéro de carte invalide.';
      if (!isValidExpiry(card.expiry)) nextErrors.expiry = "Date d'expiration invalide (MM/AA).";
      if (!/^\d{3,4}$/.test(card.cvv.trim())) nextErrors.cvv = 'Cryptogramme invalide (3 ou 4 chiffres).';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handlePayment = () => {
    if (!cv) {
      navigate('/create-cv');
      return;
    }
    if (!validate()) {
      toast.error('Vérifiez vos informations de paiement.');
      return;
    }

    setProcessing(true);
    setTimeout(() => {
      markAsPaid(cv.id, {
        method: paymentMethod,
        provider: paymentMethod === 'mobile' ? provider : 'card',
        amount: CV_PRICE_LABEL,
      });
      setProcessing(false);
      setSuccess(true);
      toast.success('Paiement confirmé : votre CV est débloqué.');
    }, 1800);
  };

  // Écran de confirmation : l'utilisateur garde la main (plus de redirection
  // automatique au bout de deux secondes).
  if (success && cv) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 px-4 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl"
        >
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <SafeIcon icon={FiCheck} className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="mb-3 text-2xl font-bold text-gray-900">Paiement confirmé</h1>
          <p className="mb-6 text-gray-600">
            Votre CV est débloqué. Vous pouvez le télécharger maintenant — et autant de fois que vous le souhaitez
            depuis votre tableau de bord.
          </p>
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => navigate(`/preview-cv/${cv.id}`)}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 py-3 font-semibold text-white transition-colors hover:bg-green-700"
            >
              <SafeIcon icon={FiPrinter} className="h-5 w-5" />
              Télécharger mon CV
            </button>
            <Link
              to="/dashboard"
              className="block w-full rounded-lg border border-gray-300 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              Retour au tableau de bord
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!cv) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <SafeIcon icon={FiFileText} className="mb-4 h-16 w-16 text-gray-300" />
        <h1 className="mb-2 text-2xl font-bold text-gray-900">Aucun CV à débloquer</h1>
        <p className="mb-6 max-w-md text-gray-600">
          Créez d'abord votre CV : vous pourrez le prévisualiser gratuitement, puis débloquer son téléchargement.
        </p>
        <Link to="/create-cv" className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700">
          Créer mon CV
        </Link>
      </div>
    );
  }

  if (cv.isPaid) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <SafeIcon icon={FiCheck} className="mb-4 h-16 w-16 text-green-500" />
        <h1 className="mb-2 text-2xl font-bold text-gray-900">Ce CV est déjà débloqué</h1>
        <p className="mb-6 text-gray-600">Inutile de payer une seconde fois : le téléchargement est disponible.</p>
        <Link
          to={`/preview-cv/${cv.id}`}
          className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
        >
          Télécharger mon CV
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Récapitulatif */}
          <motion.section
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="mb-6 text-2xl font-bold text-gray-900">Votre commande</h2>

            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-lg font-semibold text-gray-900">{cv.label || getCVLabel(cv)}</h3>
              {cv.personalInfo?.title && <p className="text-blue-600">{cv.personalInfo.title}</p>}
              {cv.summary && <p className="mt-2 line-clamp-3 text-sm text-gray-600">{cv.summary}</p>}
            </div>

            <ul className="mt-4 space-y-3">
              {[
                'Export PDF haute qualité, sans filigrane',
                'Téléchargements illimités depuis votre tableau de bord',
                'Modifications ultérieures incluses',
                cv.coverLetter ? 'Lettre de motivation incluse' : 'Compatible avec les filtres ATS',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <SafeIcon icon={FiStar} className="h-5 w-5 flex-shrink-0 text-yellow-500" />
                  <span className="text-sm text-gray-700">{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-lg bg-blue-50 p-4">
              <p className="font-medium text-blue-800">
                Total : <span className="text-2xl">{CV_PRICE_LABEL}</span>
              </p>
              <p className="text-sm text-blue-600">Paiement unique, sans abonnement.</p>
            </div>

            <Link
              to={`/preview-cv/${cv.id}`}
              className="mt-4 inline-block text-sm text-blue-600 underline underline-offset-2 hover:text-blue-700"
            >
              Revoir mon CV avant de payer
            </Link>
          </motion.section>

          {/* Formulaire */}
          <motion.section
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="mb-6 text-2xl font-bold text-gray-900">Paiement</h2>

            <fieldset className="mb-6 space-y-3">
              <legend className="mb-3 text-lg font-semibold text-gray-900">Méthode de paiement</legend>
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method.id}
                  className={`flex cursor-pointer items-center gap-4 rounded-lg border-2 p-4 transition-colors ${
                    paymentMethod === method.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={(event) => {
                      setPaymentMethod(event.target.value);
                      setErrors({});
                    }}
                    className="sr-only"
                  />
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      paymentMethod === method.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    <SafeIcon icon={method.icon} className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-medium text-gray-900">{method.name}</span>
                    <span className="block text-sm text-gray-600">{method.description}</span>
                  </span>
                </label>
              ))}
            </fieldset>

            {paymentMethod === 'mobile' ? (
              <div className="mb-6 space-y-4">
                <fieldset>
                  <legend className="mb-2 block text-sm font-medium text-gray-700">Opérateur</legend>
                  <div className="grid grid-cols-1 gap-2">
                    {MOBILE_PROVIDERS.map((item) => (
                      <label
                        key={item.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                          provider === item.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="provider"
                          value={item.id}
                          checked={provider === item.id}
                          onChange={(event) => setProvider(event.target.value)}
                          className="sr-only"
                        />
                        <span className={`h-4 w-4 rounded-full ${item.color}`} />
                        <span className="font-medium text-gray-900">{item.name}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <Field label="Numéro de téléphone" required error={errors.phone}>
                  {(props) => (
                    <input
                      {...props}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={phoneNumber}
                      onChange={(event) => setPhoneNumber(event.target.value)}
                      placeholder="Ex : +228 90 12 34 56"
                    />
                  )}
                </Field>
              </div>
            ) : (
              <div className="mb-6 space-y-4">
                <Field label="Numéro de carte" required error={errors.cardNumber}>
                  {(props) => (
                    <input
                      {...props}
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      value={card.number}
                      onChange={(event) => setCard((prev) => ({ ...prev, number: event.target.value }))}
                      placeholder="1234 5678 9012 3456"
                      maxLength={23}
                    />
                  )}
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Expiration" required error={errors.expiry}>
                    {(props) => (
                      <input
                        {...props}
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        value={card.expiry}
                        onChange={(event) => setCard((prev) => ({ ...prev, expiry: event.target.value }))}
                        placeholder="MM/AA"
                        maxLength={5}
                      />
                    )}
                  </Field>
                  <Field label="Cryptogramme" required error={errors.cvv}>
                    {(props) => (
                      <input
                        {...props}
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        value={card.cvv}
                        onChange={(event) => setCard((prev) => ({ ...prev, cvv: event.target.value }))}
                        placeholder="123"
                        maxLength={4}
                      />
                    )}
                  </Field>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handlePayment}
              disabled={processing}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 py-4 font-semibold text-white transition-all hover:from-blue-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {processing ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Traitement en cours…
                </>
              ) : (
                <>
                  Payer {CV_PRICE_LABEL}
                  <SafeIcon icon={FiDownload} className="h-5 w-5" />
                </>
              )}
            </button>
            <p className="mt-4 text-center text-xs text-gray-500">
              Environnement de démonstration : aucun montant n'est réellement débité.
            </p>
          </motion.section>
        </div>
      </div>
    </div>
  );
};

export default Payment;
