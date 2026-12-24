/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
      colors: {
        milk: '#FFFDF9', sand: '#FFF4E6', line: '#F0E4D4', ink: '#1F1A17', soft: '#645A52',
        mandarin: { DEFAULT: '#FF6B00', hover: '#E65C00', deep: '#CC5200', tint: '#FFF0E0' },
        leaf: { DEFAULT: '#009E3C', deep: '#007A2E', tint: '#EBF8F0' }
      },
      fontFamily: {
        display: ['Nunito', 'system-ui', 'sans-serif'],
        logo: ['Fredoka', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        toy: '0 1px 0 #F0E4D4, 0 14px 30px -18px rgba(120,70,20,.35)',
        lift: '0 2px 0 #F0E4D4, 0 26px 46px -22px rgba(120,70,20,.42)'
      }
    } }
  };
