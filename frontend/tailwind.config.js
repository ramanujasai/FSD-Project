/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          main: '#0D1117',
          editor: '#0B0F14',
          panel: '#11161D',
        },
        border: {
          default: '#252B33',
        },
        text: {
          primary: '#E6EDF3',
          muted: '#8B949E',
        },
        accent: '#00D9FF',
        status: {
          success: '#3FB950',
          warning: '#D29922',
          error: '#F85149',
        }
      }
    },
  },
  plugins: [],
}
