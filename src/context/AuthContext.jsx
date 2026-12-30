import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../services/api' // ajustá la ruta según tu proyecto

const AuthContext = createContext(null)
const STORAGE_KEY = 'radio_auth'

/* Hidratación síncrona: si hay sesión guardada, no hay flash de "deslogueado" */
function readInitialUser() {
  try {
    // Sin token no hay sesión real (descarta las sesiones demo viejas)
    if (!localStorage.getItem('access_token')) return null
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readInitialUser)

  const saveSession = ({ user: userData, accessToken }) => {
    const safeUser = {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
    }
    localStorage.setItem('access_token', accessToken)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser))
    setUser(safeUser)
    return safeUser
  }

  const clearSession = () => {
    setUser(null)
    localStorage.removeItem('access_token')
    localStorage.removeItem(STORAGE_KEY)
  }

  const login = async (email, password) =>
    saveSession(await api.auth.login({ email, password }))

  const register = async (name, email, password) =>
    saveSession(await api.auth.register({ name, email, password }))

  const logout = async () => {
    try {
      await api.auth.logout()
    } finally {
      clearSession()
    }
  }

  useEffect(() => {
    window.addEventListener('auth:expired', clearSession)
    return () => window.removeEventListener('auth:expired', clearSession)
  }, [])

  const isAuthenticated = Boolean(user)

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}