import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Mediterranean palette — calm, food-forward, not clinical
        canvas: '#FAF7F1',
        ink: '#1F2A24',
        olive: {
          DEFAULT: '#3D5A3A',
          50: '#EFF2EE',
          100: '#D8E0D5',
          200: '#A8B7A2',
          300: '#7B907E', // tertiary
          400: '#5A7458',
          500: '#3D5A3A',
          600: '#324A30',
          700: '#263924',
          800: '#1B281A',
          900: '#0E1410',
        },
        terracotta: {
          DEFAULT: '#C2643A',
          soft: '#D88B6E',
        },
        muted: '#7B7468',
      },
      fontFamily: {
        // Use distinctive families; ensure variable fonts are loaded in layout.tsx
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        body: ['"Hanken Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(31,42,36,0.04), 0 4px 16px rgba(31,42,36,0.06)',
      },
    },
  },
  plugins: [],
};

export default config;
