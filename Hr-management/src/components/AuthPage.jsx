import { useState } from 'react'
import useAuth from '../hooks/useAuth'
import useTheme from '../hooks/useTheme'

export default function AuthPage({ mode, onChangeMode }) {
  const { signIn, signUp } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isSignUp = mode === 'signup'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const form = new FormData(event.currentTarget)
    try {
      if (isSignUp) {
        await signUp({
          name: form.get('name'),
          email: form.get('email'),
          password: form.get('password'),
        })
      } else {
        await signIn({ email: form.get('email'), password: form.get('password') })
      }
    } catch (submitError) {
      setError(submitError.message || 'Unable to save your account in this browser.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className={`auth-page ${theme === 'dark' ? 'theme-dark' : ''}`}>
      <button className="auth-theme-toggle" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
        {theme === 'dark' ? '☀ Light mode' : '☾ Dark mode'}
      </button>
      <section className="auth-card">
        <a className="auth-brand" href="/" aria-label="HRM Admin home">
          <img src="/hrm-logo.svg" alt="" />
          <span>HRM <b>Admin</b></span>
        </a>
        <p className="auth-eyebrow">PEOPLE OPERATIONS</p>
        <h1>{isSignUp ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-intro">{isSignUp ? 'Set up an account to manage your HR workspace.' : 'Sign in to continue to your HR workspace.'}</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignUp && <label>Full name<input name="name" autoComplete="name" required maxLength="80" /></label>}
          <label>Email address<input name="email" type="email" autoComplete="email" required maxLength="254" /></label>
          <label>Password<input name="password" type="password" autoComplete={isSignUp ? 'new-password' : 'current-password'} minLength={isSignUp ? 8 : undefined} required /></label>
          {isSignUp && <p className="auth-hint">Use at least 8 characters.</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button auth-submit" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : isSignUp ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="auth-switch">
          {isSignUp ? 'Already have an account?' : 'New to HRM Admin?'}{' '}
          <button type="button" onClick={() => { setError(''); onChangeMode(isSignUp ? 'login' : 'signup') }}>
            {isSignUp ? 'Sign in' : 'Create an account'}
          </button>
        </p>
        <p className="auth-disclaimer">Demo authentication: accounts and HR records are stored in this browser, not a secure server.</p>
      </section>
    </main>
  )
}
