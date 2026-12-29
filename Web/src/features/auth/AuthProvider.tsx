import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { TokenResponse } from '@/api/types'
import { AuthContext } from './useAuth'
import { api } from '@/api/client'
import {
  clearStoredSession,
  refreshSession,
  setStoredSession,
  subscribeUnauthorized,
} from '@/api/http'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [isRestoring, setIsRestoring] = useState(true)
  const queryClient = useQueryClient()

  // The next person to log in on this tab must not see cached data of the previous one.
  useEffect(() => {
    if (!token) queryClient.clear()
  }, [queryClient, token])

  useEffect(() => {
    clearStoredSession()
    const unsubscribe = subscribeUnauthorized(() => setToken(null))
    void refreshSession()
      .then((accessToken) => setToken(accessToken))
      .finally(() => setIsRestoring(false))
    return unsubscribe
  }, [])

  const setSession = useCallback((session: TokenResponse) => {
    setStoredSession(session)
    setToken(session.accessToken)
  }, [])

  const logout = useCallback(async () => {
    clearStoredSession()
    setToken(null)
    try {
      await api.logout()
    } catch {
      // Explicit logout should still clear the in-memory session if the backend call fails.
    }
  }, [])

  const value = useMemo(() => {
    const roles = readRoles(token)
    return {
      token,
      isRestoring,
      isAuthenticated: Boolean(token),
      roles,
      isAdmin: roles.includes('Admin'),
      setSession,
      logout,
    }
  }, [isRestoring, logout, setSession, token])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function readRoles(token: string | null) {
  if (!token) {
    return []
  }

  try {
    const payload = JSON.parse(atob(toBase64(token.split('.')[1] ?? ''))) as Record<string, unknown>
    const roleClaim =
      payload.role ??
      payload.roles ??
      payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']
    return Array.isArray(roleClaim)
      ? roleClaim.filter((role): role is string => typeof role === 'string')
      : typeof roleClaim === 'string'
        ? [roleClaim]
        : []
  } catch {
    return []
  }
}

function toBase64(value: string) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  return normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
}
