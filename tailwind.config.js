/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        game: {
          green: '#19ff31',
          'green-soft': '#8aff6d',
          yellow: '#ffe640',
          red: '#ff3e49',
          blue: '#47a7ff',
          purple: '#cb62ff',
          ink: '#080a0f',
          panel: 'rgba(5, 7, 12, 0.9)',
        }
      },
      fontFamily: {
        mono: ['"Courier New"', 'Consolas', 'monospace'],
      },
      animation: {
        'pulse-fast': 'pulse 1.4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
