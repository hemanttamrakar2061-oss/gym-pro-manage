/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // ── Airbnb canvas & surface ──────────────────────────────────────
        'canvas':           '#ffffff',
        'canvas-dark':      '#ffffff',   // remapped: was black, now white canvas
        'canvas-light':     '#f7f7f7',   // remapped: soft surface for alternating sections
        'surface-deep':     '#f7f7f7',   // remapped: subtle bg (was near-black)
        'surface-elevated': '#ffffff',   // remapped: card surface (was dark panel)
        'surface-soft':     '#f7f7f7',
        'surface-card':     '#ffffff',

        // ── Airbnb accent: Rausch ────────────────────────────────────────
        'primary':          '#ff385c',
        'primary-bright':   '#ff385c',
        'primary-deep':     '#e0304f',
        'on-primary':       '#ffffff',

        // ── Airbnb ink ───────────────────────────────────────────────────
        'ink':              '#222222',
        'on-dark':          '#222222',   // remapped: text on light bg
        'body-text':        '#222222',

        // ── Airbnb muted / secondary text ────────────────────────────────
        'muted':            '#6a6a6a',
        'on-dark-mute':     '#6a6a6a',   // remapped
        'stone':            '#6a6a6a',   // remapped

        // ── Airbnb borders ───────────────────────────────────────────────
        'hairline':         '#dddddd',
        'hairline-light':   '#dddddd',   // remapped
        'hairline-dark':    '#dddddd',   // remapped (was used but undefined — now defined)
        'hairline-strong':  '#222222',
        'faint':            '#ebebeb',
      },
      borderRadius: {
        'none': '0',
        'xs':   '4px',
        'sm':   '8px',
        'md':   '14px',
        'lg':   '20px',
        'xl':   '32px',
        'full': '9999px',
      },
      fontFamily: {
        sans:    ['"Airbnb Cereal VF"', 'Circular', 'system-ui', 'sans-serif'],
        display: ['"Airbnb Cereal VF"', 'Circular', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-xl': ['80px',  { lineHeight: '1.0',  letterSpacing: '-0.8px' }],
        'display-lg': ['48px',  { lineHeight: '1.21', letterSpacing: '-0.48px' }],
        'display-md': ['40px',  { lineHeight: '1.2',  letterSpacing: '-0.4px' }],
        'heading-lg': ['32px',  { lineHeight: '1.19', letterSpacing: '-0.32px' }],
        'heading-md': ['24px',  { lineHeight: '1.33', letterSpacing: '0' }],
        'heading-sm': ['20px',  { lineHeight: '1.4',  letterSpacing: '0' }],
        'body-lg':    ['18px',  { lineHeight: '1.56', letterSpacing: '-0.09px' }],
        'body-md':    ['16px',  { lineHeight: '1.5',  letterSpacing: '0.24px' }],
        'body-sm':    ['14px',  { lineHeight: '1.43', letterSpacing: '0' }],
        'caption':    ['13px',  { lineHeight: '1.4',  letterSpacing: '0' }],
      },
      boxShadow: {
        'card':   '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.12)',
        'panel':  '0 8px 24px rgba(0,0,0,0.10)',
      },
    },
  },
  plugins: [],
}
