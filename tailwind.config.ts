import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: "#0D2131",
          green: "#D1F43b",
          gray: "#C1C1C1"
        }
      },
      boxShadow: {
        soft: "0 10px 30px rgba(13, 33, 49, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
