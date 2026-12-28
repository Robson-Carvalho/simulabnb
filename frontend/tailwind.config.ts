import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bnb: {
          primary: '#A6193C',
          'primary-hover': '#8A1431',
          'primary-soft': '#F9EBEE',
          accent: '#E87722',
          'accent-hover': '#CF6516',
          bg: '#F8F9FA',
          surface: '#FFFFFF',
          border: '#E2E8F0',
          text: '#111827',
          muted: '#4B5563',
          success: '#15803D',
          error: '#B91C1C',
          warning: '#B45309'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(17, 24, 39, 0.04)'
      }
    }
  },
  plugins: []
};

export default config;
