# EvalPro Frontend — React + TypeScript + Vite

Plateforme d'évaluation intelligente des enseignants · Interface web.

## Stack technique
- **React 18** + **TypeScript**
- **Vite** (build + dev server)
- **Tailwind CSS** (design tokens custom)
- **React Router v6** (routing + lazy loading)
- **Axios** (client HTTP + intercepteur JWT auto-refresh)
- **Zustand** (state auth)
- **TanStack React Query** (cache API)
- **Recharts** (graphiques : radar, bar, scatter, heatmap)
- **Sonner** (toasts)
- **Vitest + MSW** (tests unitaires + mocks API)
- **Husky + lint-staged** (pre-commit hooks)

## Installation (3 étapes)

```bash
# 1. Cloner et installer
git clone <repo> evalPro-frontend && cd evalPro-frontend
npm install

# 2. Variables d'environnement
cp .env.development .env.local
# Éditer VITE_API_URL si besoin (défaut: http://localhost:8000/api)

# 3. Lancer le dev server
npm run dev
# → http://localhost:3000
```

## Scripts disponibles

| Commande | Description |
|---|---|
| `npm run dev` | Dev server + HMR (port 3000) |
| `npm run build` | Build production dans `dist/` |
| `npm run preview` | Prévisualiser le build |
| `npm run lint` | Vérifier ESLint |
| `npm run lint:fix` | Corriger auto |
| `npm run format` | Prettier sur src/ |
| `npm run test` | Vitest (watch) |
| `npm run test:coverage` | Coverage > 70% |

## Architecture `src/`

```
src/
├── assets/           # Fonts, images
├── components/
│   ├── charts/       # RadarChart, HeatmapGrid, ScatterPlot, BarChart
│   ├── forms/        # StarRating, CriteriaForm, EvalForm
│   ├── layout/       # AdminLayout, TeacherLayout (sidebar + outlet)
│   └── ui/           # Badge, Button, Card, PageLoader, Pagination, Skeleton
├── hooks/
│   └── useAuth.ts    # useLogin, useVerifyOTP, useLogout, useMe
├── lib/
│   ├── apiClient.ts  # Axios + intercepteur JWT auto-refresh
│   └── utils.ts      # cn(), scoreColor(), fmtDate(), initials()
├── pages/
│   ├── admin/        # Dashboard, Teachers, Campaigns, Analytics, Clusters, Biases…
│   ├── auth/         # LoginPage, OTPPage, SSOCallback
│   ├── director/     # DirectorDashboard
│   ├── public/       # EvalPage (token), EvalSuccess
│   └── teacher/      # TeacherProfile, TeacherAttendance
├── router/index.tsx  # Routes lazy + ProtectedRoute par rôle
├── services/         # authService, evalService, teacherService, analyticsService…
├── store/
│   └── authStore.ts  # Zustand (user, isAuthenticated, role helpers)
├── test/
│   └── mocks/        # MSW handlers (API mock en test)
├── types/index.ts    # Tous les types TypeScript partagés
├── App.tsx           # Bootstrap (récupère user au démarrage)
├── index.css         # Tailwind + classes utilitaires
└── main.tsx          # ReactDOM, QueryClient, Router, Toaster
```

## Rôles et routes

| Rôle | Routes accessibles |
|---|---|
| `ADMIN` | `/admin/*` (tout) |
| `TEACHER` | `/teacher/profile`, `/teacher/attendance` |
| `DIRECTOR` | `/director/dashboard`, `/admin/analytics` (lecture) |
| Public | `/login`, `/eval/:token` (lien token) |

## Git Flow

```
main (protégée — merge via PR uniquement)
├── feature/auth-eval-ui     → Dev 1
└── feature/dashboard-ai-ui  → Dev 2
```

Commits : `feat(module): description` · `fix(module): description` · `chore: description`

## Variables d'environnement

| Variable | Défaut | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8000/api` | URL de l'API backend Django |
| `VITE_APP_NAME` | `EvalPro` | Nom de l'app |
| `VITE_TOKEN_EXPIRY_MS` | `1800000` | Durée JWT (30 min) |
| `VITE_ENABLE_QUERY_DEVTOOLS` | `true` | DevTools React Query |
