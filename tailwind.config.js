/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{svelte,js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        felt: {
          DEFAULT: '#1a472a',
          light: '#2d5a3f',
        },
        'card-back': '#1e3a5f',
        'card-red': '#dc2626',
        'card-black': '#1f2937',
        gold: '#fbbf24',
      },
    },
  },
  plugins: [],
};
