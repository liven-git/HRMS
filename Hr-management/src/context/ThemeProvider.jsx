import { useEffect, useState } from 'react'
import { ThemeContext } from './ThemeContext'

const THEME_KEY = 'hr-management-theme-v1'

function readTheme() {
  const theme = localStorage.getItem(THEME_KEY)
  return theme === 'dark' ? 'dark' : 'light'
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  function toggleTheme() {
    setTheme((current) => current === 'dark' ? 'light' : 'dark')
  }

  return <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>{children}</ThemeContext.Provider>
}
