/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        bg: '#07090F',
        card: '#111318',
        'card-hover': '#191C24',
        accent: '#FF6B2B',
        'accent-dark': '#D4551F',
        primary: '#F0F2F8',
        secondary: '#6B7280',
        border: '#1E222E',
        'card-border': '#1E222E',
        gold: '#F5C842',
      },
    },
  },
  plugins: [],
}
