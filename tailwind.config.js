/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        bg: '#EEEDE9',
        card: '#1C1C1C',
        'card-hover': '#252525',
        accent: '#3DDC6E',
        'accent-dark': '#2BC25A',
        primary: '#111111',
        secondary: '#888888',
        border: '#D8D7D3',
        'card-border': '#2E2E2E',
      },
    },
  },
  plugins: [],
}
