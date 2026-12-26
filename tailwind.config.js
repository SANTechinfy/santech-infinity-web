import defaultTheme from 'tailwindcss/defaultTheme';

/** SANTech Infinity design tokens */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#070B14', // Obsidian Navy
          950: '#04070D',
          900: '#070B14',
          800: '#0A1B3D', // Deep Infinity Navy
          700: '#11284F',
        },
        infinity: {
          DEFAULT: '#0084FF', // Infinity Blue
          600: '#006BDB',
          400: '#39A2FF',
        },
        growth: {
          DEFAULT: '#14B8A6', // Growth Teal
          600: '#0D9488',
          400: '#2DD4BF',
          300: '#5EEAD4',
        },
        innovation: '#8A2BE2',
        platinum: '#C7D2D9',
        cloud: '#F8FAFC',
        line: '#E2E8F0',
        mist: '#EEF2F6',
      },
      fontFamily: {
        display: ['Montserrat', ...defaultTheme.fontFamily.sans],
        sans: ['Manrope', ...defaultTheme.fontFamily.sans],
      },
      backgroundImage: {
        'grad-innovation': 'linear-gradient(135deg, #0084FF 0%, #14B8A6 55%, #8A2BE2 100%)',
        'grad-infinity': 'linear-gradient(135deg, #0A1B3D 0%, #0084FF 55%, #14B8A6 100%)',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(7,11,20,.04), 0 8px 24px -12px rgba(7,11,20,.12)',
        lift: '0 2px 4px rgba(7,11,20,.04), 0 24px 48px -18px rgba(7,11,20,.25)',
        glow: '0 10px 30px -10px rgba(0,132,255,.65)',
      },
      maxWidth: {
        site: '1240px',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'none' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(.9)', opacity: '.7' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
      },
      animation: {
        'fade-up': 'fade-up .6s cubic-bezier(.2,.7,.2,1) both',
        'spin-slow': 'spin 60s linear infinite',
        float: 'float 7s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2.4s cubic-bezier(.2,.7,.2,1) infinite',
      },
    },
  },
  plugins: [],
};
