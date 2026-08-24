/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Deep pine ink — carries the "black" of the Kenyan palette without
        // reading as flat black.
        ink: {
          DEFAULT: '#0E1A16',
          50: '#F3F7F5',
          100: '#E2EAE6',
          200: '#C2D3CC',
          300: '#93AEA2',
          400: '#5E8175',
          500: '#3C6055',
          600: '#284740',
          700: '#1B332D',
          800: '#132520',
          900: '#0E1A16',
        },
        // "Shamba" green — primary brand / trust colour.
        shamba: {
          50: '#ECF7F1',
          100: '#D2ECDD',
          200: '#A4D9BC',
          300: '#6EC097',
          400: '#3FA377',
          500: '#1F8A5F',
          600: '#14704C',
          700: '#105A3E',
          800: '#0D4733',
          900: '#093325',
        },
        // Jua (sun) — secondary accent, used sparingly for energy.
        jua: {
          50: '#FFF7E6',
          100: '#FFEBC2',
          200: '#FFD98A',
          300: '#FCBE4D',
          400: '#F2A20C',
          500: '#D98A06',
          600: '#B06A05',
          700: '#874E09',
          800: '#633A0C',
          900: '#452809',
        },
        // Udongo (clay / red-oxide soil) — tertiary accent + alert tone.
        udongo: {
          50: '#FDF1EE',
          100: '#FADCD4',
          200: '#F4B9A9',
          300: '#E98F77',
          400: '#DB6447',
          500: '#C4462B',
          600: '#A3341F',
          700: '#7E2818',
          800: '#5C1D13',
          900: '#401510',
        },
        // Warm paper neutrals instead of cold greys.
        paper: {
          DEFAULT: '#FBF8F3',
          50: '#FDFCF9',
          100: '#FBF8F3',
          200: '#F4EFE6',
          300: '#E9E1D4',
          400: '#D8CCB9',
          500: '#B9AA93',
        },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Instrument Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      letterSpacing: {
        tightest: '-0.045em',
      },
      boxShadow: {
        card: '0 1px 2px rgba(14,26,22,0.04), 0 8px 24px -12px rgba(14,26,22,0.18)',
        lift: '0 2px 6px rgba(14,26,22,0.06), 0 24px 48px -24px rgba(14,26,22,0.32)',
        pill: '0 6px 20px -8px rgba(14,26,22,0.35)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'sheet-up': {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.32s cubic-bezier(0.22,1,0.36,1) both',
        'scale-in': 'scale-in 0.22s cubic-bezier(0.22,1,0.36,1) both',
        'sheet-up': 'sheet-up 0.28s cubic-bezier(0.22,1,0.36,1) both',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
}
