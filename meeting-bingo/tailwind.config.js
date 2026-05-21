/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        square: {
          default: '#ffffff',
          filled: '#3b82f6',
          free: '#fef3c7',
          winning: '#86efac',
          near: '#fde68a',
        },
      },
    },
  },
  plugins: [],
}

