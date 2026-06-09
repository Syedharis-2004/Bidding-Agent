/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: "#0B0F19",
        darkCard: "rgba(17, 25, 40, 0.75)",
        darkBorder: "rgba(255, 255, 255, 0.08)",
        glassText: "rgba(255, 255, 255, 0.85)",
        glassSub: "rgba(255, 255, 255, 0.6)",
        primaryGlow: "#4F46E5",  // Indigo
        accentGlow: "#10B981",   // Emerald
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
        glow: "0 0 15px rgba(79, 70, 229, 0.3)",
        emeraldGlow: "0 0 15px rgba(16, 185, 129, 0.3)",
      },
      backdropBlur: {
        glass: "12px",
      }
    },
  },
  plugins: [],
}
