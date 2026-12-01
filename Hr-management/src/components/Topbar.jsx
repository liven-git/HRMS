import { useEffect, useRef } from 'react'
import Icon from './Icon'
import useTheme from '../hooks/useTheme'
import useAuth from '../hooks/useAuth'

export default function Topbar({ search, onSearchChange, onLogout }) {
  const searchInput = useRef(null)
  const { theme, toggleTheme } = useTheme()
  const { user } = useAuth()

  useEffect(() => {
    function focusSearch(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInput.current?.focus()
      }
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

  return (
    <header className="topbar">
      <div className="topbar-actions">
        <label className="global-search">
          <Icon name="search" />
          <input ref={searchInput} value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search employees..." aria-label="Search employees" />
          <kbd>⌘ K</kbd>
        </label>
        <button className="topbar-icon-button" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
        <button className="logout-button" type="button" onClick={onLogout} aria-label={`Sign out ${user.name}`}>
          <Icon name="logout" /><span>Log out</span>
        </button>
      </div>
    </header>
  )
}
