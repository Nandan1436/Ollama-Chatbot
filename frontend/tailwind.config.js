/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0f172a',
        sidebar: '#1e293b',
        surface: '#1e3a5f',
        accent: '#3b82f6',
        'accent-hover': '#2563eb',
        'msg-user': '#1d4ed8',
        'msg-assistant': '#334155',
        border: '#2d4a6e',
      },
    },
  },
  plugins: [],
}

