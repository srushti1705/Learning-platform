/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#10B981",
        "primary-container": "#059669",
        secondary: "#06B6D4",
        "secondary-container": "#164E63",
        "on-secondary-container": "#CFFAFE",
        tertiary: "#F59E0B",
        background: "#090D16",
        surface: "#111827",
        "on-surface": "#F8FAFC",
        "on-surface-variant": "#94A3B8",
        "outline-variant": "#1E293B",
        "primary-fixed": "rgba(16, 185, 129, 0.16)",
        "secondary-fixed": "rgba(6, 182, 212, 0.16)",
        "tertiary-fixed": "rgba(245, 158, 11, 0.16)",
        "surface-container-high": "#1E293B",
        "surface-container-low": "#0F172A",
      },
      spacing: {
        "margin-desktop": "48px",
        "margin-mobile": "16px",
        gutter: "24px",
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "sans-serif"],
        headline: ["'Outfit'", "sans-serif"],
      },
      boxShadow: {
        studio: "0 20px 50px -12px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.06)",
      },
    },
  },
  plugins: [],
};
