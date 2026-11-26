/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'hospital-green': '#2D5F3F',
        'hospital-gold': '#D4AF37',
        primary: {
          green: '#2D5F3F',
          gold: '#D4AF37',
        },
        role: {
          admissions: '#3B82F6',
          doctor: '#10B981',
          dietitian: '#8B5CF6',
          purchasing: '#F59E0B',
          kitchen: '#EF4444',
          foodserver: '#06B6D4',
        }
      },
      fontFamily: {
        'sans': ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        'heading': ['Poppins', 'Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        'georgia': ['Poppins', 'Inter', 'sans-serif'],
        'candal': ['Poppins', 'Inter', 'sans-serif'],
        'caprasimo': ['Poppins', 'Inter', 'sans-serif'],
        'dm-sans': ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        'dm-mono': ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        'dm-serif': ['Poppins', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}