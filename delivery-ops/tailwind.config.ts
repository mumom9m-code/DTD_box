import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101828",       // dashboard text
        night: "#0B1E3B",     // deep blue — brand base
        saffron: "#E8A13C",   // accent — CTAs, active route
        sand: "#F7F4EE",      // page background
        go: "#1D9E6F",        // delivered
        stop: "#D64545",      // failed
      },
    },
  },
  plugins: [],
};
export default config;
