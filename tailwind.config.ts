/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f8fee9',
          100: '#effdcf',
          200: '#e0fba6',
          300: '#cff76e',
          400: '#d6fa77',
          500: '#c6f23c', // Streetwear Volt
          600: '#4d7c0f', // dark enough for white text AND text on white
          700: '#3f660c',
          800: '#33520a',
          900: '#2a4308',
          950: '#162403',
        },
        accent: {
          50: '#f0f3ff',
          100: '#e1e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1', // Modern Electric Indigo
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        neutral: {
          50: '#fafafa',
          100: '#f5f5f5',
          200: '#e5e5e5',
          300: '#d4d4d4',
          400: '#a3a3a3',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#1f1f23', // Modern Dark Graphite
          900: '#111115', // Midnight Titanium
          950: '#09090b', // Deep Space Black
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        display: ['var(--font-playfair)', 'serif'],
        arabic: ['var(--font-amiri)', 'serif'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms'),
  ],
}