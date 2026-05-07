/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      colors: {
        navy: {
          DEFAULT: '#0f1b35',
          2: '#162040',
          3: '#1e2d52',
        },
        gold: {
          DEFAULT: '#c9a84c',
          2: '#e8c96b',
          pale: '#f5e6b8',
        },
        cream: {
          DEFAULT: '#f8f5ee',
          2: '#f0ebe0',
        },
        slate: {
          custom: '#5a6a8a',
          2: '#8494b0',
          3: '#b0bcd0',
        },
      },
      borderRadius: {
        card: '12px',
        input: '8px',
        lg2: '20px',
      },
      boxShadow: {
        card: '0 4px 24px rgba(15,27,53,.12)',
        sm: '0 2px 10px rgba(15,27,53,.08)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease',
        'slide-up': 'slideUp 0.25s ease',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
