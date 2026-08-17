/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Thème clair : "ink" = fond de page (blanc), "paper" = couleur de texte principale (quasi-noir)
        ink: "#FFFFFF",
        paper: "#141412",
        brand: {
          red: "#E2001A",
          redHover: "#B90015",
          redSoft: "rgba(226, 0, 26, 0.08)",
        },
        grey: {
          300: "#4A4A46",
          400: "#6B6B66",
          600: "#8C8C88",
          700: "#A6A6A2",
          800: "#D4D4D0",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          card: "#F7F7F5",
          cardHover: "#EFEFEC",
          border: "#E4E4E0",
        },
      },
      fontFamily: {
        display: ["Cormorant Garamond", "serif"],
        body: ["Manrope", "sans-serif"],
      },
      fontSize: {
        hero: [
          "clamp(2.25rem, 4.8vw, 4.25rem)",
          { lineHeight: "1.1", letterSpacing: "-0.01em", fontWeight: "400" },
        ],
        h1: [
          "clamp(1.875rem, 3.2vw, 2.75rem)",
          { lineHeight: "1.15", letterSpacing: "-0.005em", fontWeight: "400" },
        ],
        h2: [
          "clamp(1.5rem, 2.5vw, 2.125rem)",
          { lineHeight: "1.2", letterSpacing: "0em", fontWeight: "400" },
        ],
        h3: [
          "clamp(1.15rem, 1.8vw, 1.375rem)",
          { lineHeight: "1.3", letterSpacing: "0em", fontWeight: "500" },
        ],
        caption: [
          "0.75rem",
          { lineHeight: "1.4", letterSpacing: "0.08em", fontWeight: "600" },
        ],
      },
      spacing: {
        section: "6.5rem",
        sectionSm: "3.5rem",
      },
      borderRadius: {
        card: "2px",
        pill: "2px",
      },
      boxShadow: {
        card: "none",
        glow: "none",
      },
      transitionTimingFunction: {
        default: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
      maxWidth: {
        container: "1280px",
      },
    },
  },
  plugins: [],
};
