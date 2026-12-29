import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  clearStoredSession,
  getStoredSession,
  refreshSession,
  setStoredSession,
  subscribeUnauthorized,
} from './http'
import type { TokenResponse } from './types'

describe('refreshSession', () => {
  const fetchMock = vi.fn()
  const onUnauthorized = vi.fn()
  let unsubscribe: () => void

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    setStoredSession({ accessToken: 'old' } as TokenResponse)
    unsubscribe = subscribeUnauthorized(onUnauthorized)
  })

  afterEach(() => {
    unsubscribe()
    clearStoredSession()
    vi.unstubAllGlobals()
    vi.resetAllMocks()
  })

  it('ends the session when the server rejects the refresh token', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 401 }))

    await expect(refreshSession()).resolves.toBeNull()
    expect(getStoredSession()).toBeNull()
    expect(onUnauthorized).toHaveBeenCalledOnce()
  })

  it.each([
    ['network error', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['server error', () => Promise.resolve(new Response(null, { status: 502 }))],
  ])('keeps the session after a %s', async (_, respond) => {
    fetchMock.mockImplementation(respond)

    await expect(refreshSession()).resolves.toBeNull()
    expect(getStoredSession()?.accessToken).toBe('old')
    expect(onUnauthorized).not.toHaveBeenCalled()
  })
})
