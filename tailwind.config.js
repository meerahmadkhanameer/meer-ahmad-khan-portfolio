/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gray: {
          50: '#f5f5f4',
          100: '#ebebea',
          200: '#d4d4d8',
          300: '#b4b4bc',
          400: '#9a9aa2',
          500: '#71717a',
          600: '#2a2a2e',
          700: '#1c1c20',
          800: '#141418',
          900: '#0b0b0e',
          950: '#050507',
        },
        yellow: {
          300: '#faf466',
          400: '#f5ed00',
          500: '#e5c100',
        },
        nexvora: '#f5ed00',
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        muted: 'var(--muted)',
        border: 'var(--border)',
        accent: 'var(--accent)',
        'accent-secondary': 'var(--accent-secondary)',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      screens: {
        '2xl': '1536px',
        '3xl': '1920px',
        '4k': '2560px',
      },
      boxShadow: {
        soft: '0 14px 36px -14px rgba(0, 0, 0, 0.85)',
        elevated: '0 28px 72px -18px rgba(0, 0, 0, 0.96)',
        'accent-glow': '0 12px 32px -10px rgba(245, 237, 0, 0.34)',
        'cosmic-glow': '0 0 80px -24px rgba(255, 255, 255, 0.14)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      opacity: {
        12: '0.12',
        26: '0.26',
        32: '0.32',
        36: '0.36',
        42: '0.42',
        82: '0.82',
        92: '0.92',
        94: '0.94',
        98: '0.98',
      },
      keyframes: {
        'marquee-left': {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-right': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
        'aurora-drift': {
          '0%, 100%': { transform: 'translate3d(0px, 0px, 0) scale(1)' },
          '33%': { transform: 'translate3d(38px, -24px, 0) scale(1.05)' },
          '66%': { transform: 'translate3d(-28px, 22px, 0) scale(0.96)' },
        },
        'aurora-drift-reverse': {
          '0%, 100%': { transform: 'translate3d(0px, 0px, 0) scale(1)' },
          '33%': { transform: 'translate3d(-34px, 26px, 0) scale(1.04)' },
          '66%': { transform: 'translate3d(30px, -18px, 0) scale(0.96)' },
        },
        'float-y': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-11px)' },
        },
        'float-diagonal': {
          '0%, 100%': { transform: 'translate3d(0px, 0px, 0px) rotate(0deg)' },
          '50%': { transform: 'translate3d(8px, -12px, 0px) rotate(1.5deg)' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        'spin-reverse-slow': {
          from: { transform: 'rotate(360deg)' },
          to: { transform: 'rotate(0deg)' },
        },
        'pulse-ring': {
          '0%, 100%': { opacity: '0.24', transform: 'scale(0.98)' },
          '50%': { opacity: '0.52', transform: 'scale(1.02)' },
        },
      },
      animation: {
        'marquee-left': 'marquee-left 36s linear infinite',
        'marquee-right': 'marquee-right 42s linear infinite',
        'aurora-drift': 'aurora-drift 22s ease-in-out infinite',
        'aurora-drift-reverse': 'aurora-drift-reverse 26s ease-in-out infinite',
        'float-y': 'float-y 6s ease-in-out infinite',
        'float-y-delayed': 'float-y 7.5s ease-in-out 1.5s infinite',
        'float-diagonal': 'float-diagonal 9s ease-in-out infinite',
        'spin-slow': 'spin-slow 54s linear infinite',
        'spin-reverse-slow': 'spin-reverse-slow 40s linear infinite',
        'pulse-ring': 'pulse-ring 5.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
