import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import Field from '../components/ui/Field';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { isValidEmail, isValidPhone } from '../utils/cv';
import { MIN_PASSWORD_LENGTH } from '../config/constants';

const { FiUser, FiEye, FiEyeOff } = FiIcons;

const EMPTY_FORM = { name: '', email: '', password: '', confirmPassword: '', phone: '' };

/**
 * Connexion / inscription.
 *
 * Corrections :
 *  - après identification, l'utilisateur était toujours envoyé sur le tableau de
 *    bord, même s'il avait été interrompu en cliquant sur « Adapter CV » : il
 *    est désormais renvoyé là où il voulait aller ;
 *  - la longueur minimale du mot de passe était vérifiée à la CONNEXION : un
 *    ancien compte avec un mot de passe court se voyait reprocher un format
 *    invalide au lieu d'être connecté ;
 *  - aucune confirmation de mot de passe à l'inscription (une faute de frappe
 *    verrouillait le compte définitivement, sans réinitialisation possible) ;
 *  - l'utilisateur déjà connecté pouvait revenir sur cette page et repartir de
 *    zéro sans le vouloir.
 */
const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register, isAuthenticated, loading } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const destination = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/dashboard';

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate(destination, { replace: true });
    }
  }, [loading, isAuthenticated, destination, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setGlobalError('');
  };

  const switchMode = () => {
    setIsLogin((current) => !current);
    setErrors({});
    setGlobalError('');
    setFormData((prev) => ({ ...EMPTY_FORM, email: prev.email }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.email.trim()) nextErrors.email = "L'email est requis.";
    else if (!isValidEmail(formData.email)) nextErrors.email = "Format d'email invalide.";

    if (!formData.password) nextErrors.password = 'Le mot de passe est requis.';

    if (!isLogin) {
      // Les règles de format ne s'appliquent qu'à la création du compte.
      if (formData.password && formData.password.length < MIN_PASSWORD_LENGTH) {
        nextErrors.password = `Au moins ${MIN_PASSWORD_LENGTH} caractères.`;
      }
      if (formData.password !== formData.confirmPassword) {
        nextErrors.confirmPassword = 'Les mots de passe ne correspondent pas.';
      }
      if (!formData.name.trim()) nextErrors.name = 'Le nom complet est requis.';
      if (formData.phone && !isValidPhone(formData.phone)) nextErrors.phone = 'Numéro de téléphone invalide.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setGlobalError('');

    try {
      const result = isLogin
        ? await login(formData.email, formData.password)
        : await register({
            name: formData.name.trim(),
            email: formData.email,
            password: formData.password,
            phone: formData.phone.trim(),
          });

      if (result.success) {
        toast.success(isLogin ? 'Connexion réussie.' : 'Compte créé. Bienvenue !');
        navigate(destination, { replace: true });
      } else {
        setGlobalError(result.error || 'Une erreur est survenue.');
      }
    } catch (error) {
      console.error('[auth] Soumission impossible', error);
      setGlobalError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-12 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl"
      >
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600">
            <SafeIcon icon={FiUser} className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">{isLogin ? 'Connexion' : 'Inscription'}</h1>
          <p className="mt-2 text-gray-600">
            {isLogin ? 'Accédez à vos CV et à vos lettres.' : 'Créez votre compte gratuit en 30 secondes.'}
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          {globalError && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
              {globalError}
            </div>
          )}

          {!isLogin && (
            <>
              <Field label="Nom complet" required error={errors.name}>
                {(props) => (
                  <input {...props} name="name" type="text" autoComplete="name" value={formData.name} onChange={handleChange} />
                )}
              </Field>
              <Field label="Téléphone" error={errors.phone} hint="Facultatif — utile pour le paiement Mobile Money.">
                {(props) => (
                  <input {...props} name="phone" type="tel" autoComplete="tel" value={formData.phone} onChange={handleChange} />
                )}
              </Field>
            </>
          )}

          <Field label="Adresse email" required error={errors.email}>
            {(props) => (
              <input {...props} name="email" type="email" autoComplete="email" value={formData.email} onChange={handleChange} />
            )}
          </Field>

          <Field
            label="Mot de passe"
            required
            error={errors.password}
            hint={isLogin ? undefined : `${MIN_PASSWORD_LENGTH} caractères minimum.`}
          >
            {(props) => (
              <div className="relative">
                <input
                  {...props}
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  value={formData.password}
                  onChange={handleChange}
                  className={`${props.className} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  className="absolute inset-y-0 right-0 flex items-center rounded px-3 text-gray-400 hover:text-gray-600"
                >
                  <SafeIcon icon={showPassword ? FiEyeOff : FiEye} className="h-5 w-5" />
                </button>
              </div>
            )}
          </Field>

          {!isLogin && (
            <Field label="Confirmer le mot de passe" required error={errors.confirmPassword}>
              {(props) => (
                <input
                  {...props}
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
              )}
            </Field>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-sm font-medium text-white transition-all hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Veuillez patienter…' : isLogin ? 'Se connecter' : "S'inscrire"}
          </button>

          <p className="text-center">
            <button type="button" onClick={switchMode} className="font-medium text-blue-600 hover:text-blue-700">
              {isLogin ? "Pas encore de compte ? S'inscrire" : 'Déjà un compte ? Se connecter'}
            </button>
          </p>
        </form>
      </motion.div>
    </div>
  );
};

export default Auth;
