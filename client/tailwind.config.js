/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#050D1B',
        navy: '#08172B',
        card: '#0B1D34',
        accent: '#20D5F5',
        sci: '#168BFF',
        ink: '#F4F8FF',
        muted: '#A8B8CC',
      },
      fontFamily: {
        sans: ['Inter', 'Vazirmatn', 'system-ui', 'sans-serif'],
        fa: ['Vazirmatn', 'Inter', 'system-ui', 'sans-serif'],
      },
      maxWidth: { page: '1240px' },
      boxShadow: {
        glow: '0 0 0 1px rgba(32,213,245,0.18), 0 30px 80px -40px rgba(32,213,245,0.55)',
        card: '0 24px 70px -45px rgba(0,0,0,0.95)',
      },
      keyframes: {
        float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-12px)' } },
        pulseSoft: { '0%, 100%': { opacity: '0.55' }, '50%': { opacity: '0.9' } },
      },
      animation: {
        float: 'float 9s ease-in-out infinite',
        pulseSoft: 'pulseSoft 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
