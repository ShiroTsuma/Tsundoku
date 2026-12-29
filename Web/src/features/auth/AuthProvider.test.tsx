import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import type { TokenResponse } from '@/api/types'
import { renderWithProviders } from '@/test/render'
import { AuthProvider } from './AuthProvider'
import { useAuth } from './useAuth'

afterEach(() => vi.unstubAllGlobals())

function Controls() {
  const { isAuthenticated, isRestoring, logout, setSession } = useAuth()
  if (isRestoring) return null
  return isAuthenticated ? (
    <button onClick={() => void logout()}>Log out</button>
  ) : (
    <button onClick={() => setSession({ accessToken: 'token' } as TokenResponse)}>Log in</button>
  )
}

it('drops cached data on logout', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(null, { status: 401 }))),
  )
  const user = userEvent.setup()
  const { queryClient } = renderWithProviders(
    <AuthProvider>
      <Controls />
    </AuthProvider>,
  )
  await user.click(await screen.findByRole('button', { name: 'Log in' }))
  await screen.findByRole('button', { name: 'Log out' })
  queryClient.setQueryData(['books'], ['private'])

  await user.click(screen.getByRole('button', { name: 'Log out' }))

  await waitFor(() => expect(queryClient.getQueryData(['books'])).toBeUndefined())
})
