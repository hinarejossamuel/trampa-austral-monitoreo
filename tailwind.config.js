/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        botella: '#123D34',
        senal: '#E6C229',
        'senal-suave': '#FBF3D0',
        fondo: '#EEF0ED',
        tinta: '#20282A',
        salvia: '#5C7A70',
        // Variante más oscura de #5C7A70 para texto chico sobre el fondo gris (contraste AA).
        'salvia-fuerte': '#4A655C',
        error: '#A3261B',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
