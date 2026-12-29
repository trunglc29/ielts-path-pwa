/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', '"Noto Sans SC"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Nunito"', '"Be Vietnam Pro"', '"Noto Sans SC"', 'system-ui', 'sans-serif'],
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
          deep: 'rgb(var(--sage-deep) / <alpha-value>)',
          soft: 'rgb(var(--sage-soft) / <alpha-value>)',
          border: 'rgb(var(--sage-border) / <alpha-value>)'
        },
        blush: {
          DEFAULT: 'rgb(var(--blush) / <alpha-value>)',
          deep: 'rgb(var(--blush-deep) / <alpha-value>)',
          soft: 'rgb(var(--blush-soft) / <alpha-value>)',
          border: 'rgb(var(--blush-border) / <alpha-value>)'
        },
        coral: {
          DEFAULT: 'rgb(var(--coral) / <alpha-value>)',
          deep: 'rgb(var(--coral-deep) / <alpha-value>)',
          soft: 'rgb(var(--coral-soft) / <alpha-value>)',
          border: 'rgb(var(--coral-border) / <alpha-value>)'
        },
        butter: {
          DEFAULT: 'rgb(var(--butter) / <alpha-value>)',
          deep: 'rgb(var(--butter-deep) / <alpha-value>)',
          soft: 'rgb(var(--butter-soft) / <alpha-value>)',
          border: 'rgb(var(--butter-border) / <alpha-value>)'
        }
      },
      boxShadow: {
        cozy: 'var(--shadow-cozy)',
        'cozy-float': 'var(--shadow-float)'
      }
    }
  },
  plugins: []
};
