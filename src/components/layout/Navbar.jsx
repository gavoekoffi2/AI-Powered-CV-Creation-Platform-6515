import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../../common/SafeIcon';
import { useAuth } from '../../contexts/AuthContext';

const { FiMenu, FiX, FiUser, FiLogOut, FiShield } = FiIcons;

const NAV_ITEMS = [
  { path: '/create-cv', label: 'Créer un CV' },
  { path: '/analyze-cv', label: 'Analyser un CV' },
  { path: '/update-cv', label: 'Mettre à jour' },
  { path: '/adapt-cv', label: 'Adapter à une offre' },
];

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const menuButtonRef = useRef(null);

  // Le menu mobile restait ouvert par-dessus la nouvelle page après un clic sur
  // un lien qui ne changeait pas de composant.
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isMenuOpen]);

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate('/');
  };

  const desktopLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
      isActive ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `block px-3 py-2 rounded-md text-base font-medium ${
      isActive ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
    }`;

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="sticky top-0 z-50 bg-white/95 shadow-lg backdrop-blur-sm no-print"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600">
              <span className="text-sm font-bold text-white">CV</span>
            </span>
            <span className="text-xl font-bold text-gray-900">CV Intelligence</span>
          </Link>

          <div className="hidden items-center space-x-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.path} to={item.path} className={desktopLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden items-center space-x-2 md:flex">
            {user ? (
              <>
                <NavLink to="/dashboard" className={desktopLinkClass}>
                  <span className="flex items-center gap-2">
                    <SafeIcon icon={FiUser} className="h-4 w-4" />
                    Tableau de bord
                  </span>
                </NavLink>
                {isAdmin && (
                  <NavLink
                    to="/admin"
                    className={({ isActive }) =>
                      `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive ? 'bg-purple-50 text-purple-700' : 'text-purple-600 hover:text-purple-700'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2">
                      <SafeIcon icon={FiShield} className="h-4 w-4" />
                      Admin
                    </span>
                  </NavLink>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <SafeIcon icon={FiLogOut} className="h-4 w-4" />
                  Déconnexion
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className="rounded-lg bg-blue-600 px-6 py-2 font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Connexion
              </Link>
            )}
          </div>

          <div className="md:hidden">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMenuOpen((open) => !open)}
              className="rounded-md p-2 text-gray-700 hover:bg-gray-50 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            >
              <SafeIcon icon={isMenuOpen ? FiX : FiMenu} className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* AnimatePresence manquait : l'animation `exit` déclarée n'était jamais jouée. */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-gray-200 md:hidden"
            >
              <div className="space-y-1 px-2 pb-3 pt-2">
                {NAV_ITEMS.map((item) => (
                  <NavLink key={item.path} to={item.path} className={mobileLinkClass}>
                    {item.label}
                  </NavLink>
                ))}
                {user ? (
                  <>
                    <NavLink to="/dashboard" className={mobileLinkClass}>
                      Tableau de bord
                    </NavLink>
                    <NavLink to="/profile" className={mobileLinkClass}>
                      Mon profil
                    </NavLink>
                    {isAdmin && (
                      <NavLink to="/admin" className={mobileLinkClass}>
                        Administration
                      </NavLink>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="block w-full rounded-md px-3 py-2 text-left text-base font-medium text-red-600 hover:bg-red-50"
                    >
                      Déconnexion
                    </button>
                  </>
                ) : (
                  <Link to="/auth" className="block rounded-md bg-blue-600 px-3 py-2 text-base font-medium text-white hover:bg-blue-700">
                    Connexion
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
};

export default Navbar;
