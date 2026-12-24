/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Segoe UI"',
          '"Segoe UI Web (West European)"',
          '-apple-system',
          'BlinkMacSystemFont',
          'Roboto',
          'Helvetica Neue',
          'sans-serif',
        ],
      },
      colors: {
        brand: {
          50: '#eff6fc',
          100: '#deecf9',
          200: '#c7e0f4',
          300: '#6ea2d5',
          600: '#0078d4',
          700: '#005a9e',
          800: '#004578',
          900: '#002050',
        },
        neutral: {
          gray: '#f3f2f1',
          white: '#ffffff',
        },
      },
      boxShadow: {
        fluent: '0 1.6px 3.6px 0 rgba(0,0,0,0.132), 0 0.3px 0.9px 0 rgba(0,0,0,0.108)',
        'fluent-hover':
          '0 3.2px 7.2px 0 rgba(0,0,0,0.132), 0 0.6px 1.8px 0 rgba(0,0,0,0.108)',
      },
    },
  },
  plugins: [],
};
