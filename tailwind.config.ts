import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          pink: "#F7D9E3",
          pinkDark: "#E8AFC2",
          lilac: "#E6D9F2",
          lilacDark: "#C9B3E0",
          sky: "#D7ECF7",
          skyDark: "#A9D4EA",
          cream: "#FFF8F2",
          sand: "#F5EDE6",
          navy: "#2F3A5A",
          navySoft: "#4A5675"
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" }
      },
      borderRadius: { lg: "1rem", md: "0.75rem", sm: "0.5rem" },
      fontFamily: { sans: ["var(--font-nunito)", "ui-sans-serif", "system-ui"] },
      keyframes: {
        "fade-up": { "0%": { opacity: "0", transform: "translateY(12px)" }, "100%": { opacity: "1", transform: "translateY(0)" } }
      },
      animation: { "fade-up": "fade-up .5s ease-out both" }
    }
  },
  plugins: [require("tailwindcss-animate")]
};
export default config;
