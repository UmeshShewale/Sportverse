import { jwtDecode } from 'jwt-decode'
import { createContext, useContext, useEffect, useState } from 'react'

export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(() => {
    const storedToken = localStorage.getItem('token')
    if (storedToken) {
      try {
        const decoded = jwtDecode(storedToken)
        return {
          id: decoded.AccountID,
          email: decoded.email,
          role: decoded.role
        }
      } catch (error) {
        console.error('Error decoding initial token:', error)
        return null
      }
    }
    return null
  })

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token)
        setUser({
          id: decoded.AccountID,
          email: decoded.email,
          role: decoded.role
        })
      } catch (error) {
        console.error('Error decoding token in useEffect:', error)
        setUser(null)
      }
    } else {
      setUser(null)
    }
  }, [token])

  const login = (newToken) => {
    localStorage.setItem('token', newToken)
    setToken(newToken)
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)