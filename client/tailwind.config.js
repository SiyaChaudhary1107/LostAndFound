/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#1F3864',
        'navy-dark': '#162847',
        campusRed: '#C00000',
        'campusRed-dark': '#990000',
      },
    },
  },
  plugins: [],
};
