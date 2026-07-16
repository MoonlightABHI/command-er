import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["JetBrains Mono", "SFMono-Regular", "Consolas", "Liberation Mono", "monospace"]
      },
      boxShadow: {
        card: "0 20px 55px -42px rgba(15, 23, 42, 0.38)",
        soft: "0 16px 44px -34px rgba(15, 23, 42, 0.32)",
        premium: "0 28px 90px -55px rgba(30, 64, 175, 0.36)",
        glow: "0 22px 80px -42px rgba(79, 70, 229, 0.45)"
      },
      backgroundImage: {
        "hero-grid": "radial-gradient(circle at 1px 1px, rgba(37, 99, 235, 0.12) 1px, transparent 0)",
        "ce-gradient": "linear-gradient(135deg, #2563eb 0%, #7c3aed 45%, #14b8a6 100%)"
      },
      backgroundSize: {
        "hero-grid": "28px 28px"
      }
    }
  },
  plugins: []
};

export default config;
