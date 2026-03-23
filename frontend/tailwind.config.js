/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0A6ED1',
          hover: '#0854A0',
          light: '#E8F4FC',
          muted: '#B3D7F5',
        },
        success: { DEFAULT: '#107E3E', light: '#E3F2E9', muted: '#7FC89C' },
        error: { DEFAULT: '#BB0000', light: '#FDE8E8', muted: '#F4A0A0' },
        warning: { DEFAULT: '#E9730C', light: '#FEF4E8', muted: '#F9D4A0' },
        neutral: {
          text: '#32363A',
          muted: '#6A6D70',
          border: '#D9DADB',
          bg: '#F5F6F7',
          surface: '#FFFFFF',
        },
        slate: {
          soft: '#EBECF0',
          border: '#D9DADB',
          300: '#D9DADB',
          600: '#6A6D70',
          700: '#32363A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1.125rem' }],
        sm: ['0.8125rem', { lineHeight: '1.25rem' }],
        base: ['0.875rem', { lineHeight: '1.375rem' }],
        lg: ['1rem', { lineHeight: '1.5rem' }],
        xl: ['1.125rem', { lineHeight: '1.5rem' }],
        '2xl': ['1.25rem', { lineHeight: '1.5rem' }],
        '3xl': ['1.5rem', { lineHeight: '1.75rem' }],
        display: ['1.75rem', { lineHeight: '2rem', letterSpacing: '-0.02em' }],
      },
      boxShadow: {
        card: '0 0 0 1px rgb(0 0 0 / 0.04), 0 2px 4px rgb(0 0 0 / 0.04)',
        'card-hover': '0 0 0 1px rgb(0 0 0 / 0.06), 0 4px 12px rgb(0 0 0 / 0.06)',
        input: '0 0 0 1px rgb(0 0 0 / 0.06)',
        header: '0 1px 0 0 rgb(0 0 0 / 0.06)',
      },
      borderRadius: {
        DEFAULT: '0.25rem',
        lg: '0.5rem',
        xl: '0.5rem',
        '2xl': '0.75rem',
        '3xl': '1rem',
        pill: '9999px',
      },
      spacing: {
        '4.5': '1.125rem',
        '5.5': '1.375rem',
      },
      transitionDuration: {
        150: '150ms',
      },
    },
  },
  plugins: [],
}
