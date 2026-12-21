
import { createContext, useContext, useEffect, useState } from 'react'
import { login as loginAPI, logout as logoutAPI, getMyPermissions } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('accessToken'))
  const [permissions, setPermissions] = useState([])
  const [permissionsLoaded, setPermissionsLoaded] = useState(false)

  useEffect(() => {
    let active = true

    async function loadPermissions() {
      if (!token) {
        setPermissions([])
        setPermissionsLoaded(true)
        return
      }

      setPermissionsLoaded(false)

      try {
        const userPermissions = await getMyPermissions()

        if (active) {
          setPermissions(
            userPermissions.map((permission) => permission.code)
          )
        }
      } catch (error) {
        if (active) {
          setPermissions([])
          localStorage.removeItem('accessToken')
          setToken(null)
        }
      } finally {
        if (active) {
          setPermissionsLoaded(true)
        }
      }
    }

    loadPermissions()

    return () => {
      active = false
    }
  }, [token])

  async function login(email, password) {
    const data = await loginAPI(email, password)
    setPermissionsLoaded(false)
    setToken(data.access_token)
  }

  async function logout() {
    try {
      await logoutAPI()
    } finally {
      localStorage.removeItem('accessToken')
      setToken(null)
      setPermissions([])
      setPermissionsLoaded(true)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        permissions,
        permissionsLoaded,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
