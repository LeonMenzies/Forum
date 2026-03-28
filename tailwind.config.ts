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
        background: "var(--background)",
        foreground: "var(--foreground)",
        sandy: {
          400: "#d4b483",
          500: "#c8a46e",
          600: "#b8904f",
          700: "#9e7a3d",
        },
      },
    },
  },
  plugins: [],
};
export default config;
