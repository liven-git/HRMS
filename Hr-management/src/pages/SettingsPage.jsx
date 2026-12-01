import { useState } from 'react'
import useAuth from '../hooks/useAuth'
import useTheme from '../hooks/useTheme'

export default function SettingsPage({ settings, onUpdate, onReset }) {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [profileError, setProfileError] = useState('')
  const { changePassword, updateProfile, user } = useAuth()
  const { theme, setTheme } = useTheme()

  function saveProfile(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const profile = { name: form.get('adminName').trim(), email: form.get('adminEmail').trim() }
    try {
      updateProfile(profile)
      onUpdate({ ...settings, adminName: profile.name, adminEmail: profile.email })
      setProfileError('')
      setMessage('Profile settings saved.')
    } catch (profileError) {
      setProfileError(profileError.message || 'Profile could not be saved.')
      setMessage('')
    }
  }

  async function handleChangePassword(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const current = form.get('currentPassword')
    const next = form.get('newPassword')
    if (next.length < 8 || next !== form.get('confirmPassword')) {
      setError(next.length < 8 ? 'New password must be at least 8 characters.' : 'The new passwords do not match.')
      return
    }
    try {
      await changePassword(current, next)
    } catch (passwordError) {
      setError(passwordError.message || 'Password could not be updated.')
      return
    }
    formElement.reset()
    setError('')
    setMessage('Password updated for this browser workspace.')
  }

  return (
    <div className="settings-grid">
      <section className="panel">
        <div className="panel-heading"><div><h2>Admin profile</h2><p>Update your account details.</p></div></div>
        <form className="employee-form" onSubmit={saveProfile}>
          <label>Full name<input name="adminName" defaultValue={user.name} required maxLength="80" /></label>
          <label>Email address<input name="adminEmail" type="email" defaultValue={user.email} required maxLength="254" /></label>
          {profileError && <p className="form-error">{profileError}</p>}
          <div className="form-actions"><button className="primary-button">Save profile</button></div>
        </form>
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h2>Appearance & notifications</h2><p>Personalize your HR workspace.</p></div></div>
        <div className="settings-options">
          <label>Theme<select value={theme} onChange={(event) => setTheme(event.target.value)}><option value="light">Light</option><option value="dark">Dark</option></select></label>
          <label className="toggle-row"><span><strong>In-app notifications</strong><small>Show confirmations for HR workspace updates.</small></span><input type="checkbox" checked={settings.notifications} onChange={(event) => onUpdate({ ...settings, notifications: event.target.checked })} /></label>
          <p className="settings-note">Your account and HR records are stored in this browser only. This demo does not use a secure authentication server.</p>
        </div>
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h2>Change password</h2><p>Your password is hashed before being saved locally in this demo.</p></div></div>
        <form className="employee-form" onSubmit={handleChangePassword}>
          <label>Current password<input name="currentPassword" type="password" autoComplete="current-password" required /></label>
          <label>New password<input name="newPassword" type="password" minLength="8" autoComplete="new-password" required /></label>
          <label>Confirm new password<input name="confirmPassword" type="password" minLength="8" autoComplete="new-password" required /></label>
          {error && <p className="form-error">{error}</p>}
          <div className="form-actions"><button className="primary-button">Update password</button></div>
        </form>
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h2>Application data</h2><p>Restore the original sample workspace.</p></div><button className="secondary-button danger-text" onClick={onReset}>Reset demo data</button></div>
      </section>
      {message && <p className="form-success" role="status">{message}</p>}
    </div>
  )
}
