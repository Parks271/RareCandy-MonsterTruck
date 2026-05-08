import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0f0f0f",
        foreground: "#f5f5f5",
        orange: {
          500: "#FF5500",
          600: "#e64d00",
          400: "#ff7733",
        },
        surface: {
          DEFAULT: "#1a1a1a",
          hover: "#222222",
          border: "#2a2a2a",
        },
        rarity: {
          standard: "#6b7280",
          "treasure-hunt": "#d97706",
          chase: "#3b82f6",
          "world-finals": "#dc2626",
          "super-treasure-hunt": "#7c3aed",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-slow": "spin 3s linear infinite",
        shimmer: "shimmer 1.5s infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
