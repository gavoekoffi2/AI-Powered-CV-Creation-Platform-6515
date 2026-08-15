import React from 'react';

/**
 * Filet de sécurité global.
 * Sans cela, la moindre exception de rendu (un CV mal formé, une date invalide)
 * vidait complètement la page : l'utilisateur se retrouvait devant un écran
 * blanc, sans message ni moyen de repartir.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // En production, cet endroit est le point de branchement d'un service de
    // suivi d'erreurs (Sentry, etc.).
    console.error('[ErrorBoundary] Erreur de rendu', error, info);
  }

  handleReset() {
    this.setState({ error: null });
    window.location.hash = '#/';
    window.location.reload();
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center">
        <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl">
          <h1 className="mb-3 text-2xl font-bold text-gray-900">Une erreur est survenue</h1>
          <p className="mb-6 text-gray-600">
            Désolé, quelque chose s'est mal passé de notre côté. Vos CV enregistrés ne sont pas perdus.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={this.handleReset}
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Retourner à l'accueil
            </button>
          </div>
          {import.meta.env?.DEV && (
            <pre className="mt-6 max-h-40 overflow-auto rounded bg-gray-100 p-3 text-left text-xs text-red-700">
              {String(this.state.error?.stack || this.state.error)}
            </pre>
          )}
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
