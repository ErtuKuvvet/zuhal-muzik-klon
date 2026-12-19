import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  content: [
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './composables/**/*.{js,ts}',
    './plugins/**/*.{js,ts}',
    './utils/**/*.{js,ts}',
    './app.{js,ts,vue}',
    './error.{js,ts,vue}'
  ],
  theme: {
    extend: {
      colors: {
        primary: '#111111',
        accent: '#FFD400',
        danger: '#D92027',
        surface: '#F5F5F5',
        border: '#E5E5E5',
        muted: '#888888'
      }
    }
  },
  plugins: []
}
