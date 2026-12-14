/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Instrument Sans Variable"', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque Variable"', '"Instrument Sans Variable"', 'system-ui', 'sans-serif'],
      },
      colors: {
        paper: '#F5F1E8',   // page
        card: '#FBF8F2',    // one step lighter, for raised panels
        sunk: '#EDE7DA',    // one step darker, for wells
        rule: '#E2DACB',    // lines and card edges
        rule2: '#CFC5B3',
        ink: '#1A1917',     // text
        graphite: '#5C574E',// secondary text (6.3:1 on paper)
        faint: '#6B655B',   // tertiary text (5.0:1 on paper)
        marigold: '#E9A23B',// brand mark, primary action
        marigold2: '#F0B65C',
        amber: '#8A5A0B',   // marigold as text (5.9:1 on paper)
        teal: '#1D4E4A',    // links and proof
      },
      borderRadius: { panel: '28px' },
    },
  },
  plugins: [],
}
