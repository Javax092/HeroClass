import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#e7f1ff",
        sky: "#5ec8ff",
        mint: "#59f0ba",
        sun: "#ffcc5c",
        coral: "#ff6b6b",
        cloud: "#0f1a2d",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255,255,255,.06), 0 26px 80px rgba(2, 10, 24, .48)",
      },
      fontFamily: {
        display: ["Avenir Next", "Trebuchet MS", "Verdana", "sans-serif"],
        body: ["Segoe UI", "Arial", "Helvetica", "sans-serif"],
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at top, rgba(94,200,255,.18), transparent 30%), linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)",
      },
      backgroundSize: {
        "hero-grid": "auto, 28px 28px, 28px 28px",
      },
    },
  },
  plugins: [],
};

export default config;
