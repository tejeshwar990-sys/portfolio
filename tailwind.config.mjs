/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1B2A4A',
          dark: '#0F1A30',
          light: '#2A3F6D',
        },
        cloud: {
          DEFAULT: '#F0F2F5',
          light: '#F8F9FB',
          dark: '#E2E6EB',
        },
        slate: {
          muted: '#6B7A8D',
          dark: '#374151',
        },
        aspen: {
          DEFAULT: '#E8637A',
          hover: '#D64C64',
          light: '#F9D6DC',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Instrument Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
