/** @type {import('tailwindcss').Config} */
// Palette issue du logo Musau Foundation :
// navy = bleu du texte "Musau Foundation", sun = orange du t-shirt, earth = brun des mains.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#EDF4F8', 100: '#D5E5EF', 200: '#A8C8DC', 300: '#76A5C3', 500: '#2C739C',
          600: '#235F83', 700: '#1B4F72', 800: '#143B56', 900: '#0D2A3E',
        },
        sun: { 100: '#FDE9D3', 400: '#F9A04F', 500: '#F47C20', 600: '#B8500A', 700: '#8F3D06' },
        earth: { 100: '#EFE1DA', 500: '#8A5240', 700: '#6D3B2A' },
        mist: '#F4F7FA',
        ink: '#17212B',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Work Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
