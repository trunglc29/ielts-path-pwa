/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans SC"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      colors: {
        paper: 'rgb(var(--bg) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        subtle: 'rgb(var(--surface-subtle) / <alpha-value>)',
        line: 'rgb(var(--border) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--ink-muted) / <alpha-value>)',
        sage: {
          DEFAULT: 'rgb(var(--sage) / <alpha-value>)',
          soft: 'rgb(var(--sage-soft) / <alpha-value>)',
          border: 'rgb(var(--sage-border) / <alpha-value>)'
        },
        blush: {
          DEFAULT: 'rgb(var(--blush) / <alpha-value>)',
          soft: 'rgb(var(--blush-soft) / <alpha-value>)',
          border: 'rgb(var(--blush-border) / <alpha-value>)'
        },
        coral: {
          DEFAULT: 'rgb(var(--coral) / <alpha-value>)',
          soft: 'rgb(var(--coral-soft) / <alpha-value>)',
          border: 'rgb(var(--coral-border) / <alpha-value>)'
        }
      }
    }
  },
  plugins: []
};
