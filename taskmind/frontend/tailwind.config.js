/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Couleurs primaires
        primary: {
          DEFAULT: '#1E3A5F',
          light: '#2E75B6',
          dark: '#142847',
        },
        // Couleur d'accent
        accent: {
          DEFAULT: '#4ECDC4',
          light: '#7EDDD6',
        },
        // Couleurs de surface
        surface: {
          DEFAULT: '#EEF2F7',
          card: '#FFFFFF',
        },
        // Sidebar sombre
        sidebar: '#0F2035',
        // Couleurs de texte
        text: {
          primary: '#1A1A2E',
          secondary: '#595959',
        },
        // Couleurs de priorité
        priority: {
          haute: '#EF4444',
          moyenne: '#F97316',
          basse: '#22C55E',
        },
        // Couleurs de statut
        status: {
          'a-faire': '#6B7280',
          'en-cours': '#3B82F6',
          'termine': '#22C55E',
          'bloque': '#EF4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0, 0, 0, 0.08)',
        'card-hover': '0 8px 24px rgba(0, 0, 0, 0.14)',
        'modal': '0 8px 32px rgba(0, 0, 0, 0.16)',
        'glow': '0 0 20px rgba(78, 205, 196, 0.3)',
        'inner-glow': 'inset 0 1px 0 rgba(255,255,255,0.1)',
        'sidebar': '4px 0 24px rgba(0, 0, 0, 0.25)',
      },
      backgroundImage: {
        'gradient-sidebar': 'linear-gradient(180deg, #0F2035 0%, #142847 100%)',
        'gradient-primary': 'linear-gradient(135deg, #1E3A5F 0%, #2E75B6 100%)',
        'gradient-accent': 'linear-gradient(135deg, #4ECDC4 0%, #2E75B6 100%)',
        'gradient-surface': 'linear-gradient(135deg, #EEF2F7 0%, #FFFFFF 100%)',
        'gradient-card': 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 1.5s infinite',
        'typing': 'typing 1.5s ease-in-out infinite',
      },
      keyframes: {
        typing: {
          '0%, 100%': { opacity: '0.2' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
