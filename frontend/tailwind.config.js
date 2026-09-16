/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // A working farm palette rather than a generic SaaS green: deep
        // shamba (field) green for primary actions, a warm soil clay for
        // the "something's wrong" state, and a maize-yellow accent used
        // sparingly for the healthy/positive state.
        shamba: {
          50: "#f0f7ee",
          100: "#dcebd6",
          200: "#b8d7ad",
          300: "#8fbd7e",
          400: "#69a256",
          500: "#4c8639",
          600: "#3a6b2c",
          700: "#2f5624",
          800: "#28461f",
          900: "#213a1c",
        },
        clay: {
          50: "#fdf3ee",
          100: "#fae1d3",
          200: "#f3bfa0",
          300: "#e8996d",
          400: "#da7548",
          500: "#c45a2f",
          600: "#a34523",
          700: "#82361e",
          800: "#692c1c",
          900: "#57261a",
        },
        maize: {
          50: "#fdf8ec",
          100: "#faedc7",
          200: "#f4d98a",
          300: "#edc054",
          400: "#e3a62f",
          500: "#c98a21",
          600: "#a56b1b",
        },
        cream: "#fbf8f2",
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
