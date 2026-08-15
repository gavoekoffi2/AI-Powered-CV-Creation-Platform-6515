import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import Field from '../components/ui/Field';
import { useAuth } from '../contexts/AuthContext';
import { useCV } from '../contexts/CVContext';
import { useToast } from '../contexts/ToastContext';
import { isValidEmail, isValidPhone, safeDate } from '../utils/cv';
import { MIN_PASSWORD_LENGTH } from '../config/constants';

const { FiUser, FiEdit, FiSave, FiXCircle, FiLock } = FiIcons;

const EMPTY_PASSWORD_FORM = { currentPassword: '', newPassword: '', confirmPassword: '' };

/**
 * Profil utilisateur.
 *
 * Corrections :
 *  - « Sauvegarder » se contentait d'un `console.log` : les modifications
 *    étaient perdues au changement de page, alors que l'interface affichait une
 *    validation ;
 *  - le formulaire était initialisé une seule fois avec `user`, qui arrive de
 *    façon asynchrone : en arrivant directement sur /profile (F5), les champs
 *    restaient vides pour toujours ;
 *  - « Annuler » ne remettait pas les valeurs d'origine ;
 *  - aucun moyen de changer son mot de passe.
 */
const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const { cvs } = useCV();
  const toast = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [passwordForm, setPasswordForm] = useState(EMPTY_PASSWORD_FORM);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);

  // Synchronisation avec le profil chargé (y compris après restauration de session).
  useEffect(() => {
    if (!user || isEditing) return;
    setFormData({ name: user.name || '', email: user.email || '', phone: user.phone || '' });
  }, [user, isEditing]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleCancel = () => {
    setFormData({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
    setErrors({});
    setIsEditing(false);
  };

  const handleSave = async () => {
    const nextErrors = {};
    if (!formData.name.trim()) nextErrors.name = 'Le nom complet est requis.';
    if (!isValidEmail(formData.email)) nextErrors.email = "Format d'email invalide.";
    if (formData.phone && !isValidPhone(formData.phone)) nextErrors.phone = 'Numéro de téléphone invalide.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    const result = await updateProfile(formData);
    setSaving(false);

    if (result.success) {
      setIsEditing(false);
      toast.success('Profil mis à jour.');
    } else {
      toast.error(result.error || 'Mise à jour impossible.');
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!passwordForm.currentPassword) nextErrors.currentPassword = 'Mot de passe actuel requis.';
    if (passwordForm.newPassword.length < MIN_PASSWORD_LENGTH) {
      nextErrors.newPassword = `Au moins ${MIN_PASSWORD_LENGTH} caractères.`;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      nextErrors.confirmPassword = 'Les mots de passe ne correspondent pas.';
    }

    setPasswordErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setChangingPassword(true);
    const result = await changePassword(passwordForm);
    setChangingPassword(false);

    if (result.success) {
      setPasswordForm(EMPTY_PASSWORD_FORM);
      setShowPasswordSection(false);
      toast.success('Mot de passe modifié.');
    } else {
      toast.error(result.error || 'Modification impossible.');
    }
  };

  const memberSince = safeDate(user?.createdAt);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-white p-8 shadow-lg"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-3xl font-bold text-gray-900">Mon profil</h1>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    <SafeIcon icon={FiSave} className="h-4 w-4" />
                    {saving ? 'Enregistrement…' : 'Sauvegarder'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <SafeIcon icon={FiXCircle} className="h-4 w-4" />
                    Annuler
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-2 rounded-md bg-gray-700 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                >
                  <SafeIcon icon={FiEdit} className="h-4 w-4" />
                  Modifier
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="text-center md:col-span-1">
              <div className="mx-auto mb-4 flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600">
                <SafeIcon icon={FiUser} className="h-16 w-16 text-white" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-800">{user?.name}</h2>
              <p className="text-gray-500">{user?.isAdmin ? 'Administrateur' : 'Utilisateur'}</p>
              <dl className="mt-4 space-y-1 text-sm text-gray-600">
                <div>
                  <dt className="inline font-medium">CV enregistrés : </dt>
                  <dd className="inline">{cvs.length}</dd>
                </div>
                {memberSince && (
                  <div>
                    <dt className="inline font-medium">Membre depuis : </dt>
                    <dd className="inline">
                      {new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(memberSince)}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="space-y-4 md:col-span-2">
              <Field label="Nom complet" required error={errors.name}>
                {(props) => (
                  <input
                    {...props}
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`${props.className} disabled:bg-gray-50 disabled:text-gray-600`}
                  />
                )}
              </Field>
              <Field label="Adresse email" required error={errors.email}>
                {(props) => (
                  <input
                    {...props}
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`${props.className} disabled:bg-gray-50 disabled:text-gray-600`}
                  />
                )}
              </Field>
              <Field label="Téléphone" error={errors.phone}>
                {(props) => (
                  <input
                    {...props}
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`${props.className} disabled:bg-gray-50 disabled:text-gray-600`}
                  />
                )}
              </Field>
            </div>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl bg-white p-8 shadow-lg"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900">
                <SafeIcon icon={FiLock} className="h-5 w-5 text-gray-500" />
                Mot de passe
              </h2>
              <p className="mt-1 text-sm text-gray-600">Changez régulièrement votre mot de passe.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswordSection((value) => !value)}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              {showPasswordSection ? 'Fermer' : 'Modifier le mot de passe'}
            </button>
          </div>

          {showPasswordSection && (
            <form className="mt-6 max-w-md space-y-4" onSubmit={handlePasswordChange}>
              <Field label="Mot de passe actuel" required error={passwordErrors.currentPassword}>
                {(props) => (
                  <input
                    {...props}
                    type="password"
                    autoComplete="current-password"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                  />
                )}
              </Field>
              <Field label="Nouveau mot de passe" required error={passwordErrors.newPassword}>
                {(props) => (
                  <input
                    {...props}
                    type="password"
                    autoComplete="new-password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                  />
                )}
              </Field>
              <Field label="Confirmer le nouveau mot de passe" required error={passwordErrors.confirmPassword}>
                {(props) => (
                  <input
                    {...props}
                    type="password"
                    autoComplete="new-password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                  />
                )}
              </Field>
              <button
                type="submit"
                disabled={changingPassword}
                className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {changingPassword ? 'Modification…' : 'Valider'}
              </button>
            </form>
          )}
        </motion.section>
      </div>
    </div>
  );
};

export default Profile;
