/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F0F8F9',
          100: '#E1F2F5',
          200: '#B8E3E9', // Palette 1
          300: '#93B1B5', // Palette 2
          400: '#6E989E',
          500: '#4F7C82', // Palette 3 (Primary)
          600: '#3D6166',
          700: '#2A4549',
          800: '#172B2E',
          900: '#0B2E33', // Palette 4 (Midnight Dark)
          950: '#05181B',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(11, 46, 51, 0.06)',
        'premium': '0 12px 30px -4px rgba(11, 46, 51, 0.12), 0 4px 10px -2px rgba(11, 46, 51, 0.04)',
      }
    },
  },
  plugins: [],
}
