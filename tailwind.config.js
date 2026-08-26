/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./app/**/**/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./assets/**/*.{js,jsx,ts,tsx}",
    "./utils/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontSize: {
        heading: {
          DEFAULT: "14px",
        },
        body: {
          DEFAULT: "12px",
        },
      },
      colors: {
        primary: {
         DEFAULT: '#0039FF',
          50:  '#E5EEFF',
          100: '#C2D6FF',
          200: '#85ACFF',
          300: '#4782FF',
          400: '#0A58FF',
          500: '#0047FF',
          600: '#0039CC',
          700: '#002B99',
          800: '#001D66',
          900: '#000F33',
        },
        surface: '#FFFFFF',
        background: '#F5F7FF',
        muted: '#8E9BAE',
        border: '#E4E9F2',
        card: '#F9FAFF',
        error: '#FF3B30',
        success: '#34C759',
        brandwhite: {
          DEFAULT: "#",
        },
        icon: {
          DEFAULT: "#",
        },
        secondary: "#",
        negative: "#",
        gray: {
          DEFAULT: "#",
        },
        accent: {
          DEFAULT: "#C6C6C9",
        },
        divider: {
          DEFAULT: "#",
        },
      },
        fontFamily: {
        sans:    ['Inter_400Regular', 'sans-serif'],
        medium:  ['Inter_500Medium',  'sans-serif'],
        semibold:['Inter_600SemiBold','sans-serif'],
        bold:    ['Inter_700Bold',    'sans-serif'],
      },
    },
  },
  plugins: [
    function ({ addUtilities }) {
      addUtilities({
        ".elevation-5": {
          elevation: 5,
        },
      });
    },
  ],
};
