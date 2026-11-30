/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#101012',
          2: '#16161a',
          3: '#1e1e23',
        },
        paper: '#f5f3ef',
        smoke: '#8a8a93',
        accent: {
          DEFAULT: '#ff5a1f',
          hover: '#e64d15',
          soft: '#fff1ea',
        },
        line: '#e8e5df',
        success: '#0e8a4d',
        warning: '#c77b0e',
        error: '#c92a2a',
      },
      fontFamily: {
        display: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        widest2: '0.22em',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,16,18,0.04), 0 8px 24px rgba(16,16,18,0.06)',
        lift: '0 4px 12px rgba(16,16,18,0.08), 0 24px 48px rgba(16,16,18,0.12)',
      },
    },
  },
  plugins: [],
};
