// tailwind.config.js
// Design tokens match the company panel (dark navy surfaces, gold accent).
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        mattar: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      colors: {
        background: "#0c1622",
        foreground: "#ffffff",
        card: "#0f1e27",
        popover: "#132630",
        primary: "#a9742a",
        secondary: "#17303c",
        muted: "#132833",
        "muted-foreground": "#9db0bd",
        accent: "#1a3340",
        border: "#243642",
        input: "#2e414e",
        destructive: "#f0786d",
        success: "#34c08a",
        gold: {
          DEFAULT: "#c19a4d",
          soft: "rgb(193 154 77 / 0.12)",
        },
      },
      borderColor: {
        DEFAULT: "#243642",
      },
    },
  },
  plugins: [],
};
