/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'dark-bg': '#0d0d1a',
        'dark-secondary': '#12141d',
        'dark-accent': '#181b2a',
        'dark-card': '#1a1d2e',
        'dark-hover': '#1f2235',
        'brand-blue': '#4a7cf7',
        'brand-purple': '#6b46c1',
        'text-primary': '#ffffff',
        'text-secondary': '#b4b8c9',
        'text-muted': '#8b90a0'
      },
      animation: {
        'gradient-x': 'gradient-x 3s ease infinite',
        'gradient-y': 'gradient-y 3s ease infinite',
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate'
      },
      keyframes: {
        'gradient-x': {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center'
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center'
          }
        },
        'gradient-y': {
          '0%, 100%': {
            'background-size': '400% 400%',
            'background-position': 'center top'
          },
          '50%': {
            'background-size': '400% 400%',
            'background-position': 'center bottom'
          }
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-4px)' }
        },
        'glow': {
          '0%': { 'box-shadow': '0 0 20px rgba(74, 124, 247, 0.3)' },
          '100%': { 'box-shadow': '0 0 30px rgba(107, 70, 193, 0.4)' }
        }
      }
    },
  },
  plugins: [],
}