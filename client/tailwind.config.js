/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#9F8BF9',
          500: '#7C6AF6',
          600: '#6D5EF5',
          700: '#5A4BE0',
          800: '#493CB8',
        },
        surface: {
          canvas: '#F8F8FB',
          card: '#FFFFFF',
          muted: '#F2F3F7',
          border: '#E7E8EF',
          borderStrong: '#D5D8E2',
        },
        ink: {
          primary: '#111318',
          secondary: '#474D5D',
          muted: '#6E7485',
          subtle: '#9298A8',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(17, 19, 24, 0.04)',
        cardHover: '0 4px 12px rgba(17, 19, 24, 0.06)',
        popover: '0 12px 32px rgba(17, 19, 24, 0.12)',
      },
    },
  },
  plugins: [],
};
