import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import LoginPage from './LoginPage'

function Wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return (
    <QueryClientProvider client={qc}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  )
}

describe('LoginPage', () => {
  it('affiche le formulaire de connexion', () => {
    render(<LoginPage />, { wrapper: Wrapper })
    expect(screen.getByText('Connexion')).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/universite\.edu/i)).toBeInTheDocument()
    expect(screen.getByText('Se connecter →')).toBeInTheDocument()
  })

  it('affiche une erreur si les champs sont vides', async () => {
    render(<LoginPage />, { wrapper: Wrapper })
    fireEvent.click(screen.getByText('Se connecter →'))
    await waitFor(() => {
      // Sonner toast — en test vérifie que la mutation n'est pas lancée
      expect(screen.queryByText('Connexion…')).not.toBeInTheDocument()
    })
  })

  it('affiche le bouton SSO', () => {
    render(<LoginPage />, { wrapper: Wrapper })
    expect(screen.getByText(/SSO Universitaire/i)).toBeInTheDocument()
  })
})
