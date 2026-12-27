/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        arabic: ['"Cairo"', 'system-ui', 'sans-serif'],
        sans: ['"Cairo"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        cairo: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc6fb',
          400: '#38a8f6',
          500: '#0284c7',
          600: '#0369a1',
          700: '#004f8b',
          800: '#003b73',
          900: '#002855',
        },
        gold: {
          400: '#e0b84f',
          500: '#c89b2d',
        },
      },
      boxShadow: {
        card: '0 4px 20px rgba(0, 59, 115, 0.08)',
        soft: '0 2px 10px rgba(0, 59, 115, 0.06)',
        btn: '0 6px 16px rgba(0, 59, 115, 0.18)',
      },
    },
  },
  plugins: [],
};
