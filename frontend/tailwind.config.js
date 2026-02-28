/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        neon: {
          pink: '#ff00ff',
          cyan: '#00ffff',
          purple: '#bc13fe',
        },
        casino: {
          gold: '#d4af37',
          felt: '#013220',
        }
      },
      animation: {
        'glow-pulse': 'glow 2s infinite ease-in-out',
      },
      keyframes: {
        glow: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(255,0,255,0.5)' },
          '50%': { boxShadow: '0 0 20px rgba(255,0,255,1)' },
        }
      }
    },
  },
  plugins: [],
}
