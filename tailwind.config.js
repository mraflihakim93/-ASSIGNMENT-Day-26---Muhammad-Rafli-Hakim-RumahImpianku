/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef5ff",
          100: "#dbe9ff",
          200: "#bed7ff",
          300: "#91bcff",
          400: "#5d97fd",
          500: "#3877f8",
          600: "#1b6fd8",
          700: "#1457ab",
          800: "#114a8c",
          900: "#123f74",
        },
        ink: {
          DEFAULT: "#101828",
          soft: "#475467",
          muted: "#98a2b3",
        },
        line: "#e6eaf0",
        cloud: "#f6f8fb",
        gold: "#f79009",
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        display: ['"Manrope"', '"Plus Jakarta Sans"', "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 10px rgba(16,24,40,0.06)",
        card: "0 18px 44px rgba(16,24,40,0.12)",
        glow: "0 8px 20px rgba(27,111,216,0.26)",
        lift: "0 20px 40px rgba(16,24,40,0.12)",
        float: "0 12px 32px rgba(16,24,40,0.14)",
      },
      borderRadius: {
        xl2: "16px",
        xl3: "24px",
        pill: "999px",
      },
      maxWidth: {
        content: "1180px",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-9px)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "float-slow": "float 7s ease-in-out -3s infinite",
      },
    },
  },
  plugins: [],
};
