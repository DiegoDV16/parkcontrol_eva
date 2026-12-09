/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pc: {
          bg: '#F7F5EF',
          panel: '#FFFFFF',
          panel2: '#F1EFE8',
          border: '#E2E0D8',
          mint: '#0F766E',
          mint2: '#115E59',
          text: '#1E293B',
          muted: '#627188',
          danger: '#DC2626',
          warn: '#D97706',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['Consolas', '"Courier New"', 'monospace'],
      },
      boxShadow: {
        glow: '0 1px 2px rgba(11, 43, 45, 0.04), 0 12px 32px rgba(11, 43, 45, 0.06)',
      },
    },
  },
  plugins: [],
}
