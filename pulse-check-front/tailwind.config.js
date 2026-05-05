/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // ¡Ojo con las extensiones!
  ],
  theme: {
    extend: {
      colors: {
        cyber: '#deff9a',
      },
    },
  },
  plugins: [],
}