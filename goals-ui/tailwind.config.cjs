/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{html,js,jsx,ts,tsx,css}'],
  theme: {
    extend: {},
  },
  // Ensure utilities used via @apply are generated even if content scanning misses them
  safelist: [
    { pattern: /^max-w-/ },
    { pattern: /^mx-/ },
    { pattern: /^m-/ },
    { pattern: /^mb-/ },
    { pattern: /^mt-/ },
    { pattern: /^ml-/ },
    { pattern: /^mr-/ },
    { pattern: /^my-/ },
    { pattern: /^px-/ },
    { pattern: /^bg-/ },
    { pattern: /^shadow-/ },
    { pattern: /^rounded-/ },
    { pattern: /^p/ },
    { pattern: /^border/ },
    { pattern: /^w-/ },
    { pattern: /^max-w-/ },
    { pattern: /^gap-/ },
    { pattern: /^text-/ },
    { pattern: /^hover:/ },
    { pattern: /^disabled:/ },
    { pattern: /^focus:/ },
  ],
  plugins: [],
};
