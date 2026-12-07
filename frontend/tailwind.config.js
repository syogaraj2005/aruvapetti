/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F2F7F4',
          100: '#DFECE4',
          200: '#BFD9CA',
          300: '#94BEA6',
          400: '#659C7F',
          500: '#427E60',
          600: '#2E6349',
          700: '#244F3B',
          800: '#1B3B2B',
          900: '#142B20',
          950: '#0C1C14',
        },
        cream: {
          DEFAULT: '#FAF7F0',
          50: '#FCFBF8',
          100: '#FAF7F0',
          200: '#F3ECE0',
          300: '#E7DCC9',
        },
        wood: {
          50: '#F9F5F1',
          100: '#EFE4D8',
          200: '#DFC9B4',
          300: '#C9A482',
          400: '#AF7D52',
          500: '#8F5D38',
          600: '#724626',
          700: '#5A361D',
          800: '#442815',
        },
        gold: {
          50: '#FEFBF0',
          100: '#FDF3D1',
          200: '#FAE49E',
          300: '#F4CD5C',
          400: '#E8B229',
          500: '#D19616',
          600: '#AE7510',
        },
        charcoal: '#1E2421',
      },
      fontFamily: {
        display: ['Fraunces', 'Noto Sans Tamil', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Noto Sans Tamil', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 28px rgba(27, 59, 43, 0.06)',
        card: '0 12px 34px -8px rgba(27, 59, 43, 0.09)',
        elevated: '0 22px 46px -12px rgba(27, 59, 43, 0.14)',
      },
    },
  },
  plugins: [],
};
