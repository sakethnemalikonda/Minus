import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#050505',
        paper: '#F0F0F0',
        mint: '#00E699',
        'neo-black': '#0D0D0D',
        'neo-white': '#FFFFFF',
        'neo-mint': '#00E699',
        'neo-yellow': '#F2C94C',
        'neo-orange': '#FF725E',
        'neo-blue': '#2F80ED',
        'neo-purple': '#8E44AD',
        'neo-red': '#EB5757',
      },
      boxShadow: {
        neo: '5px 5px 0px 0px rgba(255, 255, 255, 1)',
        'neo-sm': '3px 3px 0px 0px rgba(255, 255, 255, 1)',
        'neo-lg': '8px 8px 0px 0px rgba(255, 255, 255, 1)',
        'neo-dark': '5px 5px 0px 0px rgba(13, 13, 13, 1)',
        'neo-mint': '5px 5px 0px 0px #00E699',
        'neo-blue': '5px 5px 0px 0px #2F80ED',
        'neo-orange': '5px 5px 0px 0px #FF725E',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Outfit', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'dot-grid': 'radial-gradient(circle, #333 1px, transparent 1px)',
        'dot-grid-light': 'radial-gradient(circle, #ddd 1px, transparent 1px)',
        'diagonal-stripes':
          'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255, 255, 255, 0.03) 10px, rgba(255, 255, 255, 0.03) 20px)',
      },
      backgroundSize: {
        'dot-grid': '24px 24px',
      },
      animation: {
        fadeIn: 'fadeIn 0.5s ease-out forwards',
        slideUp: 'slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        slideUpFull: 'slideUpFull 0.5s cubic-bezier(0.85, 0, 0.15, 1) forwards',
        float: 'float 6s ease-in-out infinite',
        'flip-slow': 'flipY 4s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
        'arrow-idle': 'arrowIdleJump 1.15s ease-in-out infinite',
        'arrow-dip': 'arrowDipReenter 520ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUpFull: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        flipY: {
          '0%': { transform: 'rotateY(0deg)' },
          '50%': { transform: 'rotateY(180deg)' },
          '100%': { transform: 'rotateY(360deg)' },
        },
        arrowIdleJump: {
          '0%, 100%': { transform: 'translateY(-2px)' },
          '50%': { transform: 'translateY(3px)' },
        },
        arrowDipReenter: {
          '0%': { transform: 'translateY(0)', opacity: '1' },
          '42%': { transform: 'translateY(145%)', opacity: '0' },
          '43%': { transform: 'translateY(-145%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
