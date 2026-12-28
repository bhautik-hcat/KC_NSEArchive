// Midnight Pro theme; the `gold` scale holds the teal accent
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        gold: {
          200: 'var(--gold-200)',
          300: 'var(--gold-300)',
          400: 'var(--gold-400)',
          500: 'var(--gold-500)',
        },
        ivory: 'var(--text-primary)',
        emerald: {
          400: 'var(--emerald-accent)',
          500: 'var(--emerald-accent)',
        },
        crimson: {
          400: 'var(--crimson-accent)',
          500: 'var(--crimson-accent)',
        }
      },
      fontFamily: {
        serif: ['"DM Serif Display"', 'Georgia', 'serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      }
    }
  }
};
