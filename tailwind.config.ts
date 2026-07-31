import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        cream: "#f6f0df",
        brass: "#c48a2c",
        lagoon: "#0d9488",
        ember: "#b45309",
        card: "rgba(255,255,255,0.72)",
        line: "rgba(15,23,42,0.12)",
      },
      boxShadow: {
        soft: "0 24px 60px rgba(15, 23, 42, 0.10)",
      },
      backgroundImage: {
        grid:
          "linear-gradient(rgba(15,23,42,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.07) 1px, transparent 1px)",
      },
      animation: {
        sweep: "sweep 1.8s ease-in-out infinite",
        floaty: "floaty 6s ease-in-out infinite",
        pulseGlow: "pulseGlow 2s ease-in-out infinite",
      },
      keyframes: {
        sweep: {
          "0%": { transform: "translateX(-120%)" },
          "100%": { transform: "translateX(120%)" },
        },
        floaty: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 rgba(196,138,44,0)" },
          "50%": { boxShadow: "0 0 30px rgba(196,138,44,0.22)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

