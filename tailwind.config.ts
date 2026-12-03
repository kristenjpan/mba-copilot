import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Olive green accent (replaces the course's original blue).
        columbia: {
          50: '#f6f7ee',
          100: '#eceed9',
          200: '#d9deb5',
          300: '#bfc88a',
          400: '#a2ae5f',
          500: '#7f8c3f',
          600: '#556b2f',
          700: '#455824',
          800: '#3a4a20',
          900: '#2f3b1b',
        },
        // Warm beige neutrals (replaces the cool gray slate).
        slate: {
          50: '#faf6ec',
          100: '#f3ecdc',
          200: '#e5dbc3',
          300: '#d2c6a9',
          400: '#a39c86',
          500: '#857e68',
          600: '#6b6652',
          700: '#54503f',
          800: '#3a3a28',
          900: '#2a2a1c',
        },
      },
    },
  },
  plugins: [],
};

export default config;
