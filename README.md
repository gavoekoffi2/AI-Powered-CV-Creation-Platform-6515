# CVAI

CVAI is a modern, AI-powered CV builder that helps users create, analyze, and adapt their resumes for job applications.

## Features

- **AI-Powered CV Creation:** Quickly generate professional CVs with AI assistance.
- **CV Analysis:** Get instant feedback on your CV with our AI-driven analysis tool.
- **CV Adaptation:** Tailor your CV for specific job descriptions to increase your chances of success.
- **User Dashboard:** Manage your CVs, track application stats, and more.

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-repo/cvai.git
   cd cvai
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```
   or
   ```bash
   yarn install
   ```

### Running the Application

To start the development server, run:

```bash
npm run dev
```
or
```bash
yarn dev
```

The application will be available at `http://localhost:5173` (the port Vite prints on startup).

### Demo accounts

Authentication is backed by a **mock API** (`src/api.js`), not a real server:

| Email | Mot de passe | Rôle |
| --- | --- | --- |
| `admin@cvai.com` | `adminpassword` | Administrateur (accès à `/admin`) |
| `test@cvai.com` | `testpassword` | Utilisateur |

### ⚠️ Security status

**There is no server, so there is no security yet.** Authentication, the
`isAdmin` flag, the route guards and the "CV payé" state are all enforced by
JavaScript running in the user's own browser, against data stored in that
browser. Anyone can open the developer console and change any of it.

Concretely, before this goes to production the following must move server-side:

- **Authentication and sessions.** Session tokens are random and opaque (they no
  longer embed the user id, which previously let anyone grant themselves an
  admin session by typing `mock-jwt-for-1` into `localStorage`), but the session
  table itself lives in the browser.
- **Authorization.** `/admin` is guarded in the router only. The API must
  re-check the caller's role on every request.
- **Payment.** `isPaid` is a client-side flag. Unlocking a download has to be
  decided by the payment provider's webhook, server-side.
- **Password storage.** The mock keeps demo passwords in plain text in
  `src/api.js`; a real backend must store salted hashes and never return them.
- **Personal data.** CVs are kept unencrypted in `localStorage`, namespaced per
  user id and cleared on logout — adequate for a demo, not for real CVs.

Known limitations of the mock backend:

- Accounts and profile changes live in memory, so registering a user or editing a
  profile is lost when the page is reloaded. The CVs themselves are persisted in
  `localStorage` and do survive a reload.
- "Paiement" and the AI analysis/adaptation steps are simulated locally.
- Downloading a CV opens the browser's print dialog (print to PDF) rather than
  calling a server-side PDF generator.

Replacing `src/api.js` with real HTTP calls is the intended next step.

### Building for Production

To create a production-ready build, run:

```bash
npm run build
```
or
```bash
yarn build
```

The optimized files will be located in the `dist` directory.

### Linting

There is no automated test suite yet. The project is checked with ESLint, which
also runs as part of `npm run build`:

```bash
npm run lint
```

## Technologies Used

- **React:** A JavaScript library for building user interfaces.
- **Vite:** A fast build tool and development server for modern web projects.
- **Tailwind CSS:** A utility-first CSS framework for rapid UI development.
- **Framer Motion:** A production-ready motion library for React.
- **React Router:** A declarative routing library for React applications.
- **React Icons:** A library of popular icon sets for React projects.

## Contributing

Contributions are welcome! Please feel free to open an issue or submit a pull request.

## License

This project is licensed under the MIT License.
