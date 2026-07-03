import { createContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import { useMutation } from '@apollo/client/react'
import { useQuery } from '@apollo/client/react'
import { setToken, removeToken, getToken, decodeHotelToken } from '../utils/token'
import { LOGIN_MUTATION, LOGOUT_MUTATION } from '../graphql/mutations/auth'
import { ME_QUERY } from '../graphql/queries/auth'
import { client } from '../apollo/client'
export interface AuthState {
  token: string | null
  user: { username: string; email: string; role: string; authorities: string[] } | null
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  loading: boolean
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthState | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(getToken())
  const [user, setUser] = useState<{ username: string; email: string; role: string; authorities: string[] } | null>(null)

  const [loginMutation] = useMutation<{ login: { token: string; username: string; email: string } }>(LOGIN_MUTATION)
  const [logoutMutation] = useMutation<{ logout: boolean }>(LOGOUT_MUTATION)

  const { data, error, loading: meLoading } = useQuery<{ me: { id: string; username: string; email: string } | null }>(ME_QUERY, {
    skip: !token,
  })

  useEffect(() => {
    if (token && data?.me) {
      const decoded = decodeHotelToken(token)
      if (decoded) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUser({
          username: data.me.username,
          email: data.me.email,
          role: decoded.rol[0] || 'SIN_ROL',
          authorities: decoded.authorities,
        })
      }
    }
  }, [data, token])

  useEffect(() => {
    if (error) {
      removeToken()
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTokenState(null)
      setUser(null)
    }
  }, [error])

  const login = useCallback(async (username: string, password: string) => {
    const { data } = await loginMutation({
      variables: { loginRequest: { username, password } },
    })

    if (data?.login?.token) {
      const tokenRecibido = data.login.token
      setToken(tokenRecibido)
      setTokenState(tokenRecibido)

      console.log("TOKEN RECIBIDO: ", tokenRecibido);

      const decoded = decodeHotelToken(tokenRecibido)
      if (decoded) {
        setUser({
          username: data.login.username,
          email: data.login.email,
          role: decoded.rol[0] || 'SIN_ROL',
          authorities: decoded.authorities,
        })
      }
    }
  }, [loginMutation])

  const logout = useCallback(async () => {
    await client.clearStore() // Limpiar cache de Apollo
    console.log("[LOGOUT] token actual:", token);
    try {
      if (token) {
        const result = await logoutMutation({ variables: { token } })
        console.log("[LOGOUT] respuesta:", result);
      }
      else {
        console.warn("[LOGOUT] token es null — no se llama al backend")
      }
    } catch (error) {
      // Si el backend falla, igual limpiamos localmente
      console.error("[LOGOUT] error:", error);
    }
    removeToken()
    setTokenState(null)
    setUser(null)
  }, [logoutMutation, token])

  const isAuthenticated = !!token

  return (
    <AuthContext.Provider value={{ token, user, isAuthenticated, login, logout, loading: meLoading }}>
      {children}
    </AuthContext.Provider>
  )
}
