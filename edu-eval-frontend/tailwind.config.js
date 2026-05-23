/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Plus Jakarta Sans donne un côté géométrique très moderne aux titres
        display: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Inter pour les données, chiffres et tableaux (lisibilité maximale)
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // La palette de bleus demandée par ton encadreur
        navy: {
          DEFAULT: '#0a192f',   // Bleu nuit très profond (fonds sombres, textes importants)
          2: '#0f2b48',         // Bleu foncé intermédiaire
          3: '#1e3a5f',         // Bleu acier pour les bordures ou états
        },
        brand: {
          primary: '#2563eb',   // Bleu Roi / Bleu Tech (Boutons principaux, actions, liens)
          hover: '#1d4ed8',     // Bleu plus soutenu pour le survol
          light: '#eff6ff',     // Bleu très clair pour les fonds de badges ou alertes positives
        },
        // Les neutres pour nettoyer l'interface (on oublie le crème/beige)
        slate: {
          custom: '#475569',    // Slate 600 : texte secondaire équilibré
          2: '#94a3b8',         // Slate 400 : sous-titres, placeholders
          3: '#e2e8f0',         // Slate 200 : bordures fines et épurées
          bg: '#f8fafc',        // Slate 50  : fond général de l'application (lumineux et propre)
        },
        // Couleurs fonctionnelles pour les notes et les alertes (IA / Biais)
        success: {
          DEFAULT: '#059669',   // Vert émeraude pour les scores élevés (> 7.5)
          light: '#ecfdf5',
        },
        warning: {
          DEFAULT: '#d97706',   // Orange/Ambre pour la vigilance
          light: '#fffbeb',
        },
        danger: {
          DEFAULT: '#dc2626',   // Rouge pour les biais statistiques et anomalies critiques
          light: '#fef2f2',
        }
      },
      borderRadius: {
        card: '14px',           // Des angles adoucis pour une interface SaaS moderne
        input: '8px',
        lg2: '20px',
      },
      boxShadow: {
        // Des ombres très légères et diffuses pour éviter l'effet "lourd"
        card: '0 4px 20px -2px rgba(15, 23, 42, 0.06), 0 2px 8px -1px rgba(15, 23, 42, 0.04)',
        sm: '0 1px 3px rgba(15, 23, 42, 0.05)',
        md: '0 10px 25px -5px rgba(15, 23, 42, 0.08)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        'slide-up': 'slideUp 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}