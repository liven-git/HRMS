import { useState } from 'react'
import { AuthContext } from './AuthContext'

const ACCOUNTS_KEY = 'hr-management-accounts-v1'
const SESSION_KEY = 'hr-management-session-v1'
const PASSWORD_ITERATIONS = 210000

function readSession() {
  const saved = localStorage.getItem(SESSION_KEY)
  return saved ? JSON.parse(saved) : null
}

function readAccounts() {
  const saved = localStorage.getItem(ACCOUNTS_KEY)
  if (!saved) return []
  const accounts = JSON.parse(saved)
  if (!Array.isArray(accounts)) throw new Error('Saved accounts could not be read. Clear this browser’s app data and try again.')
  return accounts
}

async function derivePassword(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PASSWORD_ITERATIONS },
    key,
    256,
  )
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function createSalt() {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(salt, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function fromHex(value) {
  return new Uint8Array(value.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16)))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession)

  async function signUp({ name, email, password }) {
    const accounts = readAccounts()
    const normalizedEmail = email.trim().toLowerCase()
    if (accounts.some((account) => account.email === normalizedEmail)) {
      throw new Error('An account with this email already exists. Please sign in instead.')
    }

    const salt = createSalt()
    const account = {
      name: name.trim(),
      email: normalizedEmail,
      salt,
      passwordHash: await derivePassword(password, fromHex(salt)),
    }
    const nextAccounts = [...accounts, account]
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(nextAccounts))
    const nextUser = { name: account.name, email: account.email }
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser))
    setUser(nextUser)
  }

  async function signIn({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase()
    const account = readAccounts().find((item) => item.email === normalizedEmail)
    if (!account || await derivePassword(password, fromHex(account.salt)) !== account.passwordHash) {
      throw new Error('Email or password is incorrect.')
    }
    const nextUser = { name: account.name, email: account.email }
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser))
    setUser(nextUser)
  }

  async function changePassword(currentPassword, newPassword) {
    const accounts = readAccounts()
    const accountIndex = accounts.findIndex((item) => item.email === user.email)
    const account = accounts[accountIndex]
    if (!account || await derivePassword(currentPassword, fromHex(account.salt)) !== account.passwordHash) {
      throw new Error('Current password is incorrect.')
    }

    const salt = createSalt()
    const updatedAccounts = accounts.slice()
    updatedAccounts[accountIndex] = {
      ...account,
      salt,
      passwordHash: await derivePassword(newPassword, fromHex(salt)),
    }
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updatedAccounts))
  }

  function updateProfile({ name, email }) {
    const accounts = readAccounts()
    const normalizedEmail = email.trim().toLowerCase()
    if (accounts.some((account) => account.email === normalizedEmail && account.email !== user.email)) {
      throw new Error('An account with this email already exists.')
    }

    const accountIndex = accounts.findIndex((account) => account.email === user.email)
    if (accountIndex < 0) throw new Error('Your account could not be found in this browser.')
    const nextUser = { name: name.trim(), email: normalizedEmail }
    const updatedAccounts = accounts.slice()
    updatedAccounts[accountIndex] = { ...updatedAccounts[accountIndex], ...nextUser }
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updatedAccounts))
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser))
    setUser(nextUser)
  }

  function signOut() {
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, signUp, signIn, signOut, changePassword, updateProfile }}>{children}</AuthContext.Provider>
}
