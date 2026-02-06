/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'jira-blue': '#0052CC',
        'jira-purple': '#6554C0',
        'jira-green': '#36B37E',
        'jira-yellow': '#FFAB00',
        'jira-red': '#FF5630',
      }
    },
  },
  plugins: [],
}
