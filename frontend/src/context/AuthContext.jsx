
import { createContext, useContext, useState } from 'react'
import { login as loginAPI, logout as logoutAPI, getMyPermissions } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('accessToken'))
  const [permissions, setPermissions] = useState([])

  async function login(email, password) {
    const data = await loginAPI(email, password)
    setToken(data.access_token)

    const userPermissions = await getMyPermissions()
    setPermissions(userPermissions.map((permission) => permission.code))
  }

  async function logout() {
    await logoutAPI()
    setToken(null)
    setPermissions([])
  }

  return (
    <AuthContext.Provider
      value={{ token, permissions, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
