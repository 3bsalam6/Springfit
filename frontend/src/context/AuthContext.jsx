import { createContext, useContext, useState } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)
const STORAGE_KEY = 'springfit_user'

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)

  const login = async (credentials) => {
    const loggedUser = await authService.login(credentials)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedUser))
    setUser(loggedUser)
    return loggedUser
  }

  const register = async (payload) => {
    const registeredUser = await authService.register(payload)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(registeredUser))
    setUser(registeredUser)
    return registeredUser
  }

  const logout = () => {
    authService.logout()
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role ?? null,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
