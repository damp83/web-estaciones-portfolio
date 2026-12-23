import animate from 'tailwindcss-animate';
import plugin from 'tailwindcss/plugin';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito Variable', 'sans-serif'],
        heading: ['Outfit Variable', 'sans-serif'],
      }
    },
  },
  plugins: [
    // Clases animate-in / fade-in / zoom-in-95 / slide-in-from-* usadas en toda la web
    animate,
    // can-hover: solo en dispositivos con ratón; en táctiles los controles quedan siempre visibles
    plugin(({ addVariant }) => addVariant('can-hover', '@media (hover: hover)')),
  ],
}
