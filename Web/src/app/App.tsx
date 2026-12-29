import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import { lazy, type CSSProperties, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from '@/features/auth/AuthProvider'
import { useAuth } from '@/features/auth/useAuth'
import { AppShell } from '@/components/app/AppShell'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { CoverUploadOutbox } from '@/features/books/CoverUploadOutboxWorker'
import { BooksPage } from '@/features/books/BooksPage'
import { EpubDownloadNotifications } from '@/features/epubSearch/EpubDownloadNotifications'

const AdminPage = lazy(() =>
  import('@/features/admin/AdminPage').then((module) => ({ default: module.AdminPage })),
)
const AnalyticsPage = lazy(() =>
  import('@/features/analytics/AnalyticsPage').then((module) => ({
    default: module.AnalyticsPage,
  })),
)
const BookDetailsPage = lazy(() =>
  import('@/features/books/BookDetailsPage').then((module) => ({
    default: module.BookDetailsPage,
  })),
)
const BookFormPage = lazy(() =>
  import('@/features/books/BookFormPage').then((module) => ({ default: module.BookFormPage })),
)
const ManagePage = lazy(() =>
  import('@/features/manage/ManagePage').then((module) => ({ default: module.ManagePage })),
)
const DiscoverPage = lazy(() =>
  import('@/features/discover/DiscoverPage').then((module) => ({ default: module.DiscoverPage })),
)

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route element={<ProtectedLayout />}>
              <Route path="/books" element={<BooksPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/manage" element={<ManagePage />} />
              <Route path="/discover" element={<DiscoverPage />} />
              <Route path="/books/new" element={<BookFormPage mode="create" />} />
              <Route path="/books/:id" element={<BookDetailsPage />} />
              <Route path="/books/:id/edit" element={<BookFormPage mode="edit" />} />
              <Route
                path="/admin"
                element={
                  <AdminOnly>
                    <AdminPage />
                  </AdminOnly>
                }
              />
              <Route
                path="/admin/books/:id/edit"
                element={
                  <AdminOnly>
                    <BookFormPage admin mode="edit" />
                  </AdminOnly>
                }
              />
              <Route path="/" element={<Navigate to="/books" replace />} />
            </Route>
            <Route path="*" element={<Navigate to="/books" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster
          position="top-right"
          theme="dark"
          // Toasts are popovers: neutral surface, the type shows only in the icon colour.
          style={
            {
              '--normal-bg': 'var(--color-raised)',
              '--normal-border': 'var(--color-line-strong)',
              '--normal-text': 'var(--color-ink)',
              '--border-radius': 'var(--radius-field)',
            } as CSSProperties
          }
          toastOptions={{
            classNames: { toast: 'font-sans shadow-popover', description: '!text-ink-2' },
          }}
          icons={{
            success: <CircleCheck aria-hidden="true" className="size-4 text-status-finished" />,
            error: <CircleAlert aria-hidden="true" className="size-4 text-danger" />,
            warning: <TriangleAlert aria-hidden="true" className="size-4 text-status-hold" />,
            info: <Info aria-hidden="true" className="size-4 text-ink-2" />,
          }}
        />
      </AuthProvider>
    </QueryClientProvider>
  )
}

function AdminOnly({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth()

  if (!isAdmin) {
    return <Navigate to="/books" replace />
  }

  return children
}

function ProtectedLayout() {
  const { isAuthenticated, isRestoring } = useAuth()

  if (isRestoring) {
    return <main aria-busy="true" aria-label="Restoring session" />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <>
      <CoverUploadOutbox />
      <EpubDownloadNotifications />
      <AppShell />
    </>
  )
}
